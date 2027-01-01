/**
 * @file tile-gallery.js
 * @license GPL-3.0-or-later
 * @description Gallery of tile patterns.
 *
 * Requires:
 * - GroundForge-opt.js to render diagrams
 * - panel.js
 *
 * @namespace
 */
const GF_tiles = {
    /**
     * Path to the parent of the images folder used in this script.
     * The default value is the root relative path '/GroundForge' which works for the GitHub pages in the docs folder.
     * @type {string}
     */
    content_home: '/GroundForge',
    /**
     * Gallery of tile patterns. Enumeration of SVG files in the tileGallery folder.
     * Each SVG file contains at least one link to a pattern.html page with a query string that specifies the tile pattern.
     * Versions b/d are flipped in a vertical mirror, version V|H in a horizontal mirror.
     * @type {string[]}
     */
    gallery: [
        "H2Checker.svg",
        "H4Bathroom.svg",
        "H4Checker.svg",
        "D1.svg",
        "D2Metro.svg",
        "D2Diagonal.svg",
        "D3Metro.svg",
        "D3Bathroom.svg",
        "D4Metro.svg",
        "D4Checker.svg",
        "D4Bathroom.svg",
        "D4Diamonds.svg",
        "D4Steps.svg",
        "D5Steps.svg"
    ],
    /**
     * Handler of a clicked SVG link in the pattern gallery.
     *
     * Requires a div with id 'previews' to be present in the DOM.
     * The content of this div is replaced with inactive diagrams for pairs and threads.
     * The captions of the diagrams contain links to pages with active versions of the diagrams.
     * A set of diagrams for each link found in the SVG with the clicked link.
     *
     * @param {HTMLElement} clickedElement - The link element that was clicked to trigger the preview display.
     * @returns {boolean} - Returns false to prevent default action.
     */
    showPreviews(clickedElement) {
        const previewDiv = document.getElementById('previews');
        if (!previewDiv || !clickedElement || !clickedElement.parentElement) return false;
        previewDiv.innerHTML = '';
        Array.from(clickedElement.parentElement.children)
            .filter(el => el.tagName && el.tagName.toLowerCase() === 'a')
            .forEach(element => {
                const xlink = element.getAttribute('xlink:href');
                if (!xlink || !xlink.includes('?')) return;
                const q = xlink.split('?')[1];
                const text = (element.textContent || '').trim();
                const safePanelId = `preview_${text.replace(/[^\w-]/g, '_')}`;
                GF_panel.load({
                    id: safePanelId,
                    parent: previewDiv,
                    caption: `
                    ${text}: change&nbsp;
                    <a href="${(xlink||'').replace(/pattern/, 'stitches')}" target="_blank">stitches</a>&nbsp;
                    &nbsp;or&nbsp;
                    <a href="${xlink}" target="_blank">pattern</a>
                    `
                });
                GF_panel.diagramSVG({id: safePanelId, query: q, type: 'pair'});
                const panelContent = document.getElementById(safePanelId);
                if (!panelContent) return;
                panelContent.lastElementChild.querySelector(':scope > g')
                    .setAttribute('transform','scale(1.3) translate(-65,-18)');
                panelContent.lastElementChild.setAttribute('width', 182);
                panelContent.lastElementChild.setAttribute('height', 166);

                panelContent.insertAdjacentHTML('beforeend', PrototypeDiagram.create(TilesConfig(q)));
                panelContent.lastElementChild.getElementById("layer1")
                    .setAttribute('transform','translate(-90,-1900) scale(2.0)');
                panelContent.lastElementChild.setAttribute('width', 170);
                panelContent.lastElementChild.setAttribute('height', 210);
                panelContent.lastElementChild.querySelectorAll('foreignObject')
                    .forEach(foreignObj => foreignObj.remove());
            });
        GF_panel.scrollIfTooLittleIsVisible(previewDiv);
        return false;
    },
    /**
     * Creates a captioned panel for the gallery, adds a container for the previews and loads the tile gallery into the panel.
     *
     * @param {HTMLElement} [parent=document.body] - The parent element where the gallery will be loaded.
     */
    load(parent = document.body) {
        GF_panel.load({caption: "configurations", id: "patterns", controls: ["resize"], parent: parent});
        parent.insertAdjacentHTML('beforeend', `<div id="previews"></div>`);
        this.loadGallery({});
    },
    /**
     * Load the gallery of tile patterns into the container element.
     * The SVG files are not assigned to <img> elements but inserted directly into the DOM to allow for manipulation of the links.
     * @param {Object} namedArgs - Named arguments.
     * @param {string} [namedArgs.jsAction='GF_tiles.showPreviews(this)'] - JavaScript action to execute when a tile is clicked. GF_hybrid uses `GF_hybrid.setPattern(this)`
     * @param {string} [namedArgs.containerId='patterns'] - ID of the container element where the gallery will be loaded.
     */
    async loadGallery(namedArgs) {
        const {
            jsAction = 'GF_tiles.showPreviews(this)',
            containerId = 'patterns'
        } = namedArgs;
        const containerEl = document.getElementById(containerId);
        for (const svg of this.gallery) {
            // as <img src> it would not be part of the dom
            const response = await fetch(`${this.content_home}/tileGallery/${svg}`);
            const svgText = await response.text();
            containerEl.insertAdjacentHTML('beforeend', svgText);
            const svgEl = containerEl.lastElementChild;
            svgEl.querySelectorAll(`:scope a`).forEach(el => {
                const link = el.getAttribute('xlink:href');
                if (link !== null) {
                    el.setAttribute('xlink:href', link.replace(/.*io.GroundForge/, '/GroundForge'));
                    if (link.includes('?')) {
                        el.setAttribute('onclick', `javascript:${jsAction};return false;`);
                    }
                }
            });
            svgEl.setAttribute('width', "100");
            svgEl.removeAttribute('height');
        }
    }
};
