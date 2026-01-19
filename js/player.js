class Player
{
  activeVideo;
  videos = [];
  observers = {
    autoPlay: null
  };

  constructor(config = {}) {
    this.config = {...CONFIG, ...config};
    if (this.config.SNAPSHOT_BUTTON) {
      this.config.SNAPSHOT_BUTTON.addEventListener('click', () => this.captureSnapshot())
    }

    this.setObservers();
  }

  addVideo = (videoDOM, src, meta) => {
    videoDOM.dataset.src = src;

    this.videos.push(
      {
        dom: videoDOM,
        src: src,
        meta: meta,
        observers: {
          load: this.setLoadObserver(videoDOM, src),
        }
      }
    );

    this.setPlayListener(videoDOM);
    this.addToAutoPlayObserver(videoDOM);
  }

  setPlayListener(videoDOM) {
    videoDOM.addEventListener('play', () => {
      this.activeVideo = videoDOM;

      const video = this.findVideoBySRC(videoDOM.dataset.src);
      if (video) {
        this.setMetadata(video.meta);
        this.setActionsHandlers(video.dom);
      }
    });
  }

  setLoadObserver = (video, src) => {
    const loadObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          return;
        }
    
        video.crossOrigin = 'anonymous';
        video.src = src;
        loadObserver.disconnect();
      },
      { rootMargin: this.config.LAZY_LOADING_MARGIN }
    );

    loadObserver.observe(video);
    return loadObserver;
  }

  setObservers = () => {
    this.observers.autoPlay = this.getAutoPlayObserver()
  }

  addToAutoPlayObserver = (video) => {
    if (this.observers.autoPlay === null) {
      return;
    }

    this.observers.autoPlay.observe(video);
  }

  getAutoPlayObserver = () => {
    if (!this.isIntersectionObserverAvailable()) {
      return null;
    }

    return new IntersectionObserver(
      ([entry]) => {
        const video = this.findVideoBySRC(entry.target.dataset.src);
        
        if (!video) {
          console.error('No video found.');
          return;
        }

        if (!entry.isIntersecting) {
          this.togglePiP(video.dom, true);

          return;
        }
        
        if (this.activeVideo === video.dom) {
          this.togglePiP(this.activeVideo, false);
          return;
        }
        
        if (this.activeVideo) {
          this.togglePiP(this.activeVideo, false);
          this.activeVideo.pause();
        }

        this.activeVideo = video.dom;
        this.activeVideo.play().catch(err => console.warn('Play error:', err));
        this.setMetadata(video.meta);
        this.setActionsHandlers(video.dom);
      },
      {
        threshold: this.config.THRESHOLD
      }
    );
  }

  setMetadata = (meta) => {
    if (!this.isMediaSessionAvailable()) {
      return;
    }

    navigator.mediaSession.metadata = new MediaMetadata(meta);
  }

  setActionsHandlers = (video) => {
    if (!this.isMediaSessionAvailable()) {
      return;
    }
    
    if (!video) {
      return;
    }

    navigator.mediaSession.setActionHandler('play', () => video.play());
    navigator.mediaSession.setActionHandler('pause', () => video.pause());
    navigator.mediaSession.setActionHandler('seekbackward', (details) => video.currentTime -= details.seekOffset || this.config.ACTIONS_SEEK_OFFSET);
    navigator.mediaSession.setActionHandler('seekforward', (details) => video.currentTime += details.seekOffset || this.config.ACTIONS_SEEK_OFFSET);
  }

  togglePiP = async (video, enable) => {
    if (!video || !document.pictureInPictureEnabled) {
      return;
    }
  
    try {
      if (enable) {
        if (video !== document.pictureInPictureElement) {
          await video.requestPictureInPicture();
        }
      } else {
        if (document.pictureInPictureElement) {
          await document.exitPictureInPicture();
        }
      }
    } catch (err) {
      console.warn('PiP error:', err);
    }
  }

  isMediaSessionAvailable(showError = true) {
    if ('mediaSession' in navigator) {
      return true;
    }

    if (showError) {
      console.error('Media session not available.')
    }
    
    return false;
  }

  isIntersectionObserverAvailable() {
    return 'IntersectionObserver' in window;
  }

  findVideoBySRC = (src) => this.videos.find(video => video.src === src) || null;

  captureSnapshot = () => {
    const video = this.activeVideo;
    if (video.readyState < 2) {
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
  
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  
    canvas.toBlob((blob) => {
      if (!blob) {
        return;
      }

      const url = URL.createObjectURL(blob);
  
      const a = document.createElement('a');
      a.href = url;
      a.download = `snapshot-${Date.now()}.webp`;

      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
  
      URL.revokeObjectURL(url);
    }, 'image/webp');
  }
  
}
