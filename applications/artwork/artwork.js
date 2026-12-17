/**
 * Artwork Window Application Module.
 */

// Newest first: add new artwork at the top.
const IMAGES = [
    'nodev0.0001.webp',
    'sublime.webp',
    'steinkirch.webp',
    'memories.webp',
    'love.webp',
    'lion.webp',
    'summer.webp',
];

const BASE_PATH = '/pages/artwork/';


class ArtworkApp extends BaseApp {
    constructor() {
        super({ windowId: 'artwork-window', dockItemId: 'artwork-dock-item' });
        this.elements = {};
        this.fileListPopulated = false;

        this.images = IMAGES;
        this.init();
    }

    init() {
        super.init();
        if (!this.window) return;
        this.cacheElements();
        this.updateBadge();
    }

    cacheElements() {
        this.elements.badge = document.getElementById('artwork-count-badge');
        this.elements.menuCount = document.getElementById('artwork-menu-count');
    }

    updateBadge() {
        const { badge, menuCount } = this.elements;
        const count = this.images.length;
        const text = count > 99 ? '99+' : String(count);

        if (badge) {
            badge.textContent = text;
            badge.style.display = count > 0 ? 'flex' : 'none';
        }
        if (menuCount) {
            menuCount.textContent = text;
            menuCount.style.display = count > 0 ? 'flex' : 'none';
        }
    }

    loadImages() {
        if (this.fileListPopulated) return;
        const fileList = this.window.querySelector('.file-list');
        if (!fileList) return;

        const fragment = document.createDocumentFragment();

        for (const imageName of this.images) {
            const displayName = imageName.replace(/\.webp$/i, '');
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            fileItem.style.cursor = 'pointer';
            fileItem.addEventListener('click', () => this.openImage(imageName));

            const img = document.createElement('img');
            img.className = 'artwork-thumbnail';
            img.src = BASE_PATH + imageName;
            img.alt = displayName;
            img.loading = 'lazy';

            const fileName = document.createElement('div');
            fileName.className = 'file-name';
            fileName.textContent = displayName;

            fileItem.appendChild(img);
            fileItem.appendChild(fileName);
            fragment.appendChild(fileItem);
        }

        fileList.appendChild(fragment);
        this.fileListPopulated = true;
    }

    ensureModal() {
        let modal = document.getElementById('artwork-image-modal');
        if (modal) return modal;

        modal = document.createElement('div');
        modal.id = 'artwork-image-modal';
        Object.assign(modal.style, {
            position: 'fixed',
            inset: '0',
            backgroundColor: 'rgba(0, 0, 0, 0.9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: '10000',
            cursor: 'pointer',
            opacity: '0',
            transition: 'opacity 0.3s ease'
        });

        modal.addEventListener('click', () => this.closeImage());
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && document.getElementById('artwork-image-modal')?.style.display === 'flex') {
                this.closeImage();
            }
        });

        const img = document.createElement('img');
        Object.assign(img.style, {
            maxWidth: '90%',
            maxHeight: '90%',
            objectFit: 'contain',
            borderRadius: '8px',
            boxShadow: '0 0 40px rgba(168, 85, 247, 0.5)',
            cursor: 'default'
        });
        img.addEventListener('click', (e) => e.stopPropagation());
        modal.appendChild(img);

        document.body.appendChild(modal);
        return modal;
    }

    /** Image name from the ?artwork= query parameter, if it names a known picture. */
    getArtworkFromUrl() {
        try {
            const name = new URLSearchParams(window.location.search).get('artwork');
            return this.images.includes(name) ? name : null;
        } catch {
            return null;
        }
    }

    setArtworkInUrl(imageName) {
        try {
            const url = new URL(window.location.href);
            if (imageName) {
                url.searchParams.set('artwork', imageName);
            } else {
                url.searchParams.delete('artwork');
            }
            history.replaceState(null, '', url);
        } catch {
            // Ignore URL update failures in non-browser test hosts
        }
    }

    openImage(imageName) {
        const name = imageName.startsWith(BASE_PATH) ? imageName.slice(BASE_PATH.length) : imageName;
        const modal = this.ensureModal();
        const img = modal.querySelector('img');
        this.setArtworkInUrl(name);
        img.src = BASE_PATH + name;
        // A close still fading out must not hide the picture again once it has been reopened.
        clearTimeout(this.closeTimer);
        modal.style.display = 'flex';
        requestAnimationFrame(() => { modal.style.opacity = '1'; });
    }

    closeImage() {
        const modal = document.getElementById('artwork-image-modal');
        if (!modal) return;
        this.setArtworkInUrl(null);
        modal.style.opacity = '0';
        clearTimeout(this.closeTimer);
        this.closeTimer = setTimeout(() => { modal.style.display = 'none'; }, 300);
    }

    /** Opens the window and the picture named in the URL, e.g. ?artwork=love.webp. */
    openImageFromUrl() {
        const imageName = this.getArtworkFromUrl();
        if (!imageName) return;
        this.open();
        this.openImage(imageName);
    }

    open() {
        this.loadImages();
        super.open();
    }
}

// Expose class constructor for testing
window.ArtworkAppClass = ArtworkApp;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.ArtworkApp = new ArtworkApp();
        window.ArtworkApp.openImageFromUrl();
    });
} else {
    window.ArtworkApp = new ArtworkApp();
    window.ArtworkApp.openImageFromUrl();
}

// Expose open function globally for onclick handlers
window.openArtworkWindow = function() {
    if (window.ArtworkApp) {
        window.ArtworkApp.open();
    }
};
