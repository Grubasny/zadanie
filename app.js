const player = new Player(
  {
    SNAPSHOT_BUTTON: document.getElementById('snapshot')
  }
);

player.addVideo(document.getElementById('video-1'), VIDEOS[0].src, VIDEOS[0].meta);
player.addVideo(document.getElementById('video-2'), VIDEOS[1].src, VIDEOS[1].meta);