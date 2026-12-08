/* Media settings: change screenshotCount to support more images, or add a YouTube ID.
   See README.txt for filenames. No libraries or server are required. */
const mediaSettings = {
    'flashlight-mod':  { screenshotCount: 12, youtube: '' }
};
const extensions = ['jpg', 'png', 'webp', 'jpeg'];

// Try common file extensions so that PNG and JPG uploads both work.
async function findImage(base, description) {
    for (const extension of extensions) {
        const img = new Image();
        img.alt = description;
        const loaded = await new Promise(resolve => {
            img.onload = () => resolve(true);
            img.onerror = () => resolve(false);
            img.src = `images/${base}.${extension}`;
        });
        if (loaded) return img;
    }
    return null;
}

document.querySelectorAll('[data-cover]').forEach(async element => {
    const img = await findImage(element.dataset.cover, `${element.dataset.name} cover`);
    if (img) {
        element.replaceChildren(img);
        element.hidden = false;
        element.closest('.project-card')?.classList.add('cover-loaded');
    }
});

function openImage(img) {
    const dialog = document.createElement('dialog');
    dialog.className = 'media-viewer';
    dialog.setAttribute('aria-label', img.alt);
    const close = document.createElement('button');
    close.textContent = 'Close ×';
    close.addEventListener('click', () => dialog.close());
    dialog.append(close, img.cloneNode());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => dialog.remove());
    document.body.append(dialog);
    dialog.showModal();
}

document.querySelectorAll('[data-gallery]').forEach(section => {
    const slug = section.dataset.gallery;
    const settings = mediaSettings[slug];
    if (!settings) return;
    const grid = section.querySelector('.gallery');
    const videoArea = section.querySelector('.video-area');
    const empty = section.querySelector('.gallery-empty');
    const name = document.querySelector('h1').textContent;
    const showMedia = () => { empty.hidden = true; };
    // Keep gallery order stable, even if some files load faster than others.
    const slots = Array.from({length: settings.screenshotCount}, () => {
        const slot = document.createElement('button');
        slot.type = 'button';
        slot.hidden = true;
        grid.append(slot);
        return slot;
    });
    slots.forEach(async (slot, i) => {
        const img = await findImage(`${slug}-${i + 1}`, `${name} screenshot ${i + 1}`);
        if (!img) { slot.remove(); return; }
        slot.append(img);
        slot.setAttribute('aria-label', `Enlarge ${img.alt}`);
        slot.addEventListener('click', () => openImage(img));
        slot.hidden = false;
        showMedia();
    });
    // Optional YouTube embed; otherwise automatically show an uploaded MP4.
    if (/^[A-Za-z0-9_-]{11}$/.test(settings.youtube)) {
        const frame = document.createElement('iframe');
        frame.src = `https://www.youtube-nocookie.com/embed/${settings.youtube}`;
        frame.title = `${name} demonstration`;
        frame.loading = 'lazy';
        frame.allowFullscreen = true;
        frame.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share';
        videoArea.append(frame);
        videoArea.hidden = false;
        showMedia();
    } else {
        const video = document.createElement('video');
        video.controls = true;
        video.preload = 'metadata';
        video.playsInline = true;
        video.setAttribute('aria-label', `${name} demonstration`);
        video.addEventListener('loadedmetadata', () => {
            videoArea.hidden = false;
            showMedia();
        }, {once:true});
        video.addEventListener('error', () => { video.remove(); videoArea.hidden = true; }, {once:true});
        videoArea.append(video);
        video.src = `videos/${slug}-gameplay.mp4`;
    }
});
