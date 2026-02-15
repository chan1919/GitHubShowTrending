// ==UserScript==
// @name         GitHub添加Trending入口
// @namespace    http://tampermonkey.net/
// @version      1.3
// @description  在GitHub顶栏添加Trending入口按钮，风格与GitHub原生一致
// @author       你
// @match        https://github.com/*
// @grant        none
// @run-at       document-end
// ==/UserScript==
(function() {
    'use strict';

    // 添加样式
    function addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .github-trending-nav {
                display: flex !important;
                align-items: center !important;
                padding: 0 8px !important;
                font-size: 14px !important;
                font-weight: 600 !important;
                color: inherit !important;
                text-decoration: none !important;
                white-space: nowrap !important;
                transition: opacity 0.2s !important;
                height: 100% !important;
                opacity: 0.8;
            }
            .github-trending-nav:hover {
                opacity: 1 !important;
                text-decoration: none !important;
            }
            .github-trending-nav svg {
                margin-right: 4px !important;
                fill: currentColor !important;
            }
            /* 移动端适配 */
            @media (max-width: 768px) {
                .github-trending-nav {
                    font-size: 13px !important;
                    padding: 0 6px !important;
                }
                .github-trending-nav span {
                    display: none !important;
                }
                .github-trending-nav svg {
                    margin-right: 0 !important;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // Trending图标SVG
    const trendingIcon = `<svg height="16" viewBox="0 0 16 16" width="16" style="vertical-align: text-bottom;">
        <path d="M1.75 16A1.75 1.75 0 0 1 0 14.25V1.75C0 .784.784 0 1.75 0h8.5C11.216 0 12 .784 12 1.75v12.5c0 .085-.006.168-.018.25h2.268a.25.25 0 0 0 .25-.25V8.285a.25.25 0 0 0-.111-.208l-1.055-.703a.75.75 0 1 1 .832-1.248l1.055.703c.535.36.871.957.871 1.609v5.5A1.75 1.75 0 0 1 14.25 16h-12.5zM1.75 1.5a.25.25 0 0 0-.25.25v12.5c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25V8.285a.25.25 0 0 0-.111-.208l-1.055-.703a.75.75 0 1 1 .832-1.248l1.055.703c.535.36.871.957.871 1.609v5.5A1.75 1.75 0 0 1 14.25 16h-12.5zM5.5 4.5a.5.5 0 0 1 0-1h5a.5.5 0 0 1 0 1h-5zM5 7.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 0 1h-3a.5.5 0 0 1-.5-.5zM5.5 10a.5.5 0 0 1 0-1h2a.5.5 0 0 1 0 1h-2z"/>
    </svg>`;

    // 等待元素加载
    function waitForElement(selectors, callback, maxAttempts = 50) {
        let attempts = 0;
        const interval = setInterval(() => {
            for (const selector of selectors) {
                const element = document.querySelector(selector);
                if (element) {
                    clearInterval(interval);
                    callback(element, selector);
                    return;
                }
            }
            attempts++;
            if (attempts >= maxAttempts) {
                clearInterval(interval);
            }
        }, 100);
    }

    function addTrendingLink() {
        // 如果已存在则跳过
        if (document.querySelector('a[href="/trending"].github-trending-nav')) {
            return;
        }

        // 尝试多种选择器
        const navSelectors = [
            'header nav',
            '.AppHeader-context .AppHeader-context-compact nav',
            '.Header-nav',
            'header [role="navigation"]'
        ];

        waitForElement(navSelectors, (nav) => {
            // 创建链接
            const link = document.createElement('a');
            link.href = '/trending';
            link.className = 'github-trending-nav';
            link.innerHTML = `${trendingIcon}<span>Trending</span>`;
            link.setAttribute('data-testid', 'trending-nav-link');

            // 找到Pull requests链接并插入其后
            const allLinks = Array.from(nav.querySelectorAll('a'));
            const prLink = allLinks.find(a =>
                a.textContent.toLowerCase().includes('pull') ||
                a.getAttribute('href')?.includes('/pulls')
            );

            if (prLink && prLink.nextElementSibling) {
                nav.insertBefore(link, prLink.nextElementSibling);
            } else {
                nav.appendChild(link);
            }
        });
    }

    // 初始化
    function init() {
        addStyles();
        addTrendingLink();

        // SPA导航监听
        let lastUrl = location.href;
        new MutationObserver(() => {
            const url = location.href;
            if (url !== lastUrl) {
                lastUrl = url;
                setTimeout(addTrendingLink, 300);
            }
        }).observe(document.body, { childList: true, subtree: true });
    }

    // 页面加载完成后执行
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(init, 500));
    } else {
        setTimeout(init, 500);
    }
})();
