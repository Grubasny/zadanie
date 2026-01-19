
const VIDEOS = [
    {
        src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        meta: {
            title: 'Big Buck Bunny',
            artist: 'Blender Foundation',
            album: 'Open Movie Project',
            artwork: [
                {
                    src: 'https://peach.blender.org/wp-content/uploads/title_anouncement.jpg',
                    sizes: '512x512',
                    type: 'image/jpeg',
                },
            ],
        }
    },
    {
        src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
        meta: {
            title: 'Sintel',
            artist: 'Blender Foundation',
            album: 'Open Movie Project',
            artwork: [
                {
                    src: 'https://upload.wikimedia.org/wikipedia/commons/7/75/Sintel_poster.jpg',
                    sizes: '512x512',
                    type: 'image/jpeg',
                },
            ],
        }
    }
];

const CONFIG = {
    ACTIONS_SEEK_OFFSET: 15,
    LAZY_LOADING_MARGIN: '100px',
    THRESHOLD: 0.5
};