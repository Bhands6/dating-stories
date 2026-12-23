/* ============================================================
   人生故事屋 · 轻量 Markdown 渲染器（零依赖）
   ------------------------------------------------------------
   浏览器：<script src="md.js"></script> → window.SiteMarkdown
   Node  ：const SiteMarkdown = require('./md.js');

   设计约束：
   - 输入永远先转义 HTML 再拼标签，不给作者注入 <script>/on* 的机会。
   - 链接只允许 http(s)://、//、mailto:，其余原样当文本。
   - 只实现故事常用的子集：标题、粗体/斜体/删除线、行内代码、
     代码块、引用、有序/无序列表、分隔线、链接、段落内换行。
   - 【图N】占位符不在这里处理，由调用方渲染后替换成插图。
   ============================================================ */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.SiteMarkdown = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function safeUrl(raw) {
        var u = String(raw || '').trim();
        if (!u) return '';
        if (/^(https?:)?\/\//i.test(u) || /^mailto:/i.test(u)) return u;
        return '';
    }

    /** 行内格式：`代码`、链接、粗体、删除线、斜体 */
    function inline(text) {
        var codes = [];
        var s = String(text == null ? '' : text).replace(/`([^`]+)`/g, function (m, code) {
            codes.push('<code>' + esc(code) + '</code>');
            return '\u0000C' + (codes.length - 1) + '\u0000';
        });
        s = esc(s);
        // [文字](链接) —— URL 已被转义成 &amp;，判断协议前先还原
        s = s.replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, function (m, label, url) {
            var ok = safeUrl(url.replace(/&amp;/g, '&'));
            if (!ok) return m;
            return '<a href="' + esc(ok) + '" target="_blank" rel="noopener noreferrer nofollow">' + label + '</a>';
        });
        s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
        s = s.replace(/__([^_\n]+)__/g, '<strong>$1</strong>');
        s = s.replace(/~~([^~\n]+)~~/g, '<s>$1</s>');
        s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
        s = s.replace(/\u0000C(\d+)\u0000/g, function (m, i) { return codes[Number(i)] || ''; });
        return s;
    }

    function isBlank(l) { return /^\s*$/.test(l); }
    function isFence(l) { return /^\s*```/.test(l); }
    function isHeading(l) { return /^\s{0,3}#{1,4}\s+/.test(l); }
    function isQuote(l) { return /^\s{0,3}>\s?/.test(l); }
    function isUl(l) { return /^\s*[-*+]\s+/.test(l); }
    function isOl(l) { return /^\s*\d+[.)]\s+/.test(l); }
    function isHr(l) { return /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(l); }
    function isBlockStart(l) {
        return isBlank(l) || isFence(l) || isHeading(l) || isQuote(l) || isUl(l) || isOl(l) || isHr(l);
    }

    /** Markdown → 安全 HTML */
    function render(src) {
        var lines = String(src == null ? '' : src).replace(/\r\n?/g, '\n').split('\n');
        var out = [];
        var i = 0;
        while (i < lines.length) {
            var line = lines[i];

            // 代码块
            if (isFence(line)) {
                var lang = (line.match(/^\s*```+\s*([\w+-]*)/) || [])[1] || '';
                var buf = [];
                i++;
                while (i < lines.length && !/^\s*```+\s*$/.test(lines[i])) { buf.push(lines[i]); i++; }
                if (i < lines.length) i++;   // 吃掉收尾的 ```
                out.push('<pre><code' + (lang ? ' class="language-' + esc(lang) + '"' : '') + '>' +
                    esc(buf.join('\n')) + '</code></pre>');
                continue;
            }

            if (isBlank(line)) { i++; continue; }

            // 分隔线
            if (isHr(line)) { out.push('<hr>'); i++; continue; }

            // 标题
            var h = line.match(/^\s{0,3}(#{1,4})\s+(.*?)\s*#*\s*$/);
            if (h) {
                var lv = h[1].length;
                out.push('<h' + lv + '>' + inline(h[2]) + '</h' + lv + '>');
                i++;
                continue;
            }

            // 引用（内部递归支持多段）
            if (isQuote(line)) {
                var q = [];
                while (i < lines.length && isQuote(lines[i])) {
                    q.push(lines[i].replace(/^\s{0,3}>\s?/, ''));
                    i++;
                }
                out.push('<blockquote>' + render(q.join('\n')) + '</blockquote>');
                continue;
            }

            // 无序列表
            if (isUl(line)) {
                var items = [];
                while (i < lines.length && isUl(lines[i])) {
                    items.push('<li>' + inline(lines[i].replace(/^\s*[-*+]\s+/, '')) + '</li>');
                    i++;
                }
                out.push('<ul>' + items.join('') + '</ul>');
                continue;
            }

            // 有序列表
            if (isOl(line)) {
                var oitems = [];
                while (i < lines.length && isOl(lines[i])) {
                    oitems.push('<li>' + inline(lines[i].replace(/^\s*\d+[.)]\s+/, '')) + '</li>');
                    i++;
                }
                out.push('<ol>' + oitems.join('') + '</ol>');
                continue;
            }

            // 段落：连续非块级行合并，单行内换行保留为 <br>
            var para = [];
            while (i < lines.length && !isBlockStart(lines[i])) {
                para.push(lines[i]);
                i++;
            }
            if (para.length) out.push('<p>' + para.map(inline).join('<br>') + '</p>');
            else i++;   // 保险：绝不原地打转
        }
        return out.join('\n');
    }

    /** Markdown → 纯文本（列表摘要 / 文本化阅读用，去掉所有标记符号） */
    function toText(src) {
        return String(src == null ? '' : src)
            .replace(/\r\n?/g, '\n')
            .replace(/```[^\n]*\n?([\s\S]*?)```/g, '$1')
            .replace(/^\s{0,3}#{1,6}\s+/gm, '')
            .replace(/^\s{0,3}>\s?/gm, '')
            .replace(/^\s*[-*+]\s+/gm, '')
            .replace(/^\s*\d+[.)]\s+/gm, '')
            .replace(/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/gm, '')
            .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
            .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
            .replace(/(\*\*|__|~~|`|\*)/g, '')
            .replace(/[ \t]+/g, ' ')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
    }

    return { render: render, toText: toText, escapeHtml: esc };
});
