(() => {
        const headerSelectors = ['header', '.site-header', '[data-role="header"]'];
        const switcherSelectors = [
                '[data-language-switcher]',
                '[data-component="language-switcher"]',
                '.language-switcher',
                '.locale-switcher',
                '[class*="language"]',
                '[class*="Locale"]',
                '[id*="language"]'
        ];

        const findHeader = () => {
                for (const selector of headerSelectors) {
                        const node = document.querySelector(selector);
                        if (node) {
                                return node;
                        }
                }
                return null;
        };

        const findSwitcher = (header) => {
                for (const selector of switcherSelectors) {
                        const candidate = header.querySelector(selector);
                        if (candidate) {
                                const container = candidate.closest('.language-switcher, .locale-switcher');
                                return container ?? candidate;
                        }
                }

                const candidates = Array.from(header.querySelectorAll('*')).filter((node) => {
                        if (!(node instanceof HTMLElement)) {
                                return false;
                        }
                        if (node.dataset.languageTopBar === 'moved') {
                                return false;
                        }
                        const className = node.className ?? '';
                        const id = node.id ?? '';
                        if (typeof className === 'string' && /lang|locale/i.test(className)) {
                                return true;
                        }
                        if (typeof id === 'string' && /lang|locale/i.test(id)) {
                                return true;
                        }
                        return false;
                });

                return candidates[0] ?? null;
        };

        const applyInlineTweaks = (element) => {
                element.style.display = 'flex';
                element.style.flexWrap = 'wrap';
                element.style.gap = '0.35rem';
                element.style.margin = '0';
                element.style.padding = '0';
        };

        const moveSwitcher = () => {
                if (document.querySelector('.language-top-bar [data-language-top-bar="true"]')) {
                        return true;
                }

                const header = findHeader();
                if (!header) {
                        return false;
                }

                let switcher = findSwitcher(header);
                if (!switcher) {
                        return false;
                }

                if (switcher.dataset.languageTopBar === 'true') {
                        return true;
                }

                const existingBar = document.querySelector('.language-top-bar');
                const parent = header.parentElement ?? document.body;
                const bar = existingBar ?? document.createElement('div');

                if (!existingBar) {
                        bar.className = 'language-top-bar';
                        parent.insertBefore(bar, header);
                }

                applyInlineTweaks(switcher);

                switcher.dataset.languageTopBar = 'true';
                switcher.classList.add('language-top-bar__switcher');
                bar.appendChild(switcher);

                header.classList.add('language-top-bar__header');

                return true;
        };

        const init = () => {
                if (moveSwitcher()) {
                        return;
                }

                const observer = new MutationObserver(() => {
                        if (moveSwitcher()) {
                                observer.disconnect();
                        }
                });

                observer.observe(document.body, {
                        childList: true,
                        subtree: true
                });
        };

        if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', init, { once: true });
        } else {
                init();
        }
})();
