// ======================================
// AUDIO
// ======================================

const audio = new Audio();


// ======================================
// SONGS
// ======================================

const songs = [

    {
        title: "24K Magic",
        artist: "Bruno Mars",
        file: "music/Bruno_Mars/01. 24K Magic.mp3",
        cover: "images/24K Magic.jpg"
    },
    {
        title: "Chunky",
        artist: "Bruno Mars",
        file: "music/Bruno_Mars/02. Chunky.mp3",
        cover: "images/24K Magic.jpg"
    },
    {
        title: "That's What I Like",
        artist: "Bruno Mars",
        file: "music/Bruno_Mars/04. That's What I Like.mp3",
        cover: "images/24K Magic.jpg"
    },
    {
        title: "Versace on the Floor",
        artist: "Bruno Mars",
        file: "music/Bruno_Mars/05. Versace on the Floor.mp3",
        cover: "images/24K Magic.jpg"
    },
    {
        title: "Finesse",
        artist: "Bruno Mars",
        file: "music/Bruno_Mars/08. Finesse.mp3",
        cover: "images/24K Magic.jpg"
    },
    {
        title: "Too Good to Say Goodbye",
        artist: "Bruno Mars",
        file: "music/Bruno_Mars/09. Too Good to Say Goodbye.mp3",
        cover: "images/24K Magic.jpg"
    },

];

let currentSong = 0;
let isPlaying = false;
let shuffleMode = false;
let repeatMode = false;


// ======================================
// HTML ELEMENTS
// ======================================

const cover = document.getElementById("cover");
const songTitle = document.getElementById("song-title");
const artist = document.getElementById("artist");
const playButton = document.getElementById("play");
const previousButton = document.getElementById("previous");
const nextButton = document.getElementById("next");
const progress = document.getElementById("progress");
const progressContainer = document.getElementById("progress-container");
const currentTime = document.getElementById("current-time");
const duration = document.getElementById("duration");
const volume = document.getElementById("volume");
const songList = document.getElementById("song-list");

const search = document.getElementById("search");
const shuffleButton = document.getElementById("shuffle");
const repeatButton = document.getElementById("repeat");
const addSongButton = document.getElementById("add-song");
const fileInput = document.getElementById("file-input");


// ======================================
// LOAD SONG
// ======================================

function loadSong() {
    const song = songs[currentSong];

    if (!song) return;

    audio.src = song.file;
    songTitle.textContent = song.title;
    artist.textContent = song.artist;
    cover.src = song.cover;

    currentTime.textContent = "0:00";
    duration.textContent = "0:00";
    progress.style.width = "0%";

    createPlaylist();
}


// ======================================
// PLAY
// ======================================

async function playSong() {
    try {
        await audio.play();
        isPlaying = true;
        playButton.textContent = "⏸";
    } catch (error) {
        console.error("Could not play song:", error);
    }
}


// ======================================
// PAUSE
// ======================================

function pauseSong() {
    audio.pause();
    isPlaying = false;
    playButton.textContent = "▶";
}


// ======================================
// PLAY / PAUSE
// ======================================

playButton.addEventListener("click", () => {
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
});


// ======================================
// NEXT
// ======================================

function nextSong() {
    if (songs.length === 0) return;

    if (shuffleMode && songs.length > 1) {
        let nextIndex;

        do {
            nextIndex = Math.floor(Math.random() * songs.length);
        } while (nextIndex === currentSong);

        currentSong = nextIndex;
    } else {
        currentSong++;

        if (currentSong >= songs.length) {
            currentSong = 0;
        }
    }

    loadSong();
    playSong();
}


// ======================================
// PREVIOUS
// ======================================

function previousSong() {
    if (songs.length === 0) return;

    currentSong--;

    if (currentSong < 0) {
        currentSong = songs.length - 1;
    }

    loadSong();
    playSong();
}

nextButton.addEventListener("click", nextSong);
previousButton.addEventListener("click", previousSong);


// ======================================
// PROGRESS
// ======================================

audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;

    const percentage =
        (audio.currentTime / audio.duration) * 100;

    progress.style.width = percentage + "%";
    currentTime.textContent = formatTime(audio.currentTime);
});

audio.addEventListener("loadedmetadata", () => {
    duration.textContent = formatTime(audio.duration);
});

function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return (
        minutes +
        ":" +
        remainingSeconds.toString().padStart(2, "0")
    );
}

progressContainer.addEventListener("click", (event) => {
    if (!audio.duration) return;

    const width = progressContainer.clientWidth;
    const clickX = event.offsetX;

    audio.currentTime =
        (clickX / width) * audio.duration;
});


// ======================================
// VOLUME
// ======================================

volume.addEventListener("input", () => {
    audio.volume = Number(volume.value);
});


// ======================================
// SHUFFLE
// ======================================

shuffleButton.addEventListener("click", () => {
    shuffleMode = !shuffleMode;

    shuffleButton.classList.toggle(
        "active",
        shuffleMode
    );
});


// ======================================
// REPEAT
// ======================================

repeatButton.addEventListener("click", () => {
    repeatMode = !repeatMode;

    repeatButton.classList.toggle(
        "active",
        repeatMode
    );
});


// ======================================
// SONG ENDED
// ======================================

audio.addEventListener("ended", () => {
    if (repeatMode) {
        audio.currentTime = 0;
        playSong();
    } else {
        nextSong();
    }
});


// ======================================
// PLAYLIST
// ======================================

function createPlaylist() {
    songList.innerHTML = "";

    const filter = search.value.toLowerCase().trim();

    const filteredSongs = songs
        .map((song, index) => ({ song, index }))
        .filter(({ song }) => {
            const text =
                (song.title + " " + song.artist).toLowerCase();

            return text.includes(filter);
        });

    if (filteredSongs.length === 0) {
        songList.innerHTML =
            '<p class="empty">No songs found.</p>';
        return;
    }

    filteredSongs.forEach(({ song, index }) => {
        const item = document.createElement("div");

        item.classList.add("song-item");

        if (index === currentSong) {
            item.classList.add("playing");
        }

        item.innerHTML = `
            <img src="${song.cover}" alt="">

            <div class="song-item-info">
                <strong>${escapeHTML(song.title)}</strong>
                <span>${escapeHTML(song.artist)}</span>
            </div>

            <button class="delete-song" title="Remove song">×</button>
        `;

        item.addEventListener("click", (event) => {
            if (event.target.classList.contains("delete-song")) {
                return;
            }

            currentSong = index;
            loadSong();
            playSong();
        });

        item.querySelector(".delete-song").addEventListener(
            "click",
            (event) => {
                event.stopPropagation();

                if (songs.length === 1) {
                    alert(
                        "You need at least one song in the playlist."
                    );
                    return;
                }

                const wasCurrent = index === currentSong;

                songs.splice(index, 1);

                if (index < currentSong) {
                    currentSong--;
                }

                if (currentSong >= songs.length) {
                    currentSong = songs.length - 1;
                }

                if (wasCurrent) {
                    loadSong();
                    pauseSong();
                } else {
                    createPlaylist();
                }
            }
        );

        songList.appendChild(item);
    });
}


// ======================================
// SEARCH
// ======================================

search.addEventListener("input", createPlaylist);


// ======================================
// ADD LOCAL MP3
// ======================================

addSongButton.addEventListener("click", () => {
    fileInput.click();
});

fileInput.addEventListener("change", () => {
    const files = Array.from(fileInput.files);

    files.forEach((file) => {
        const objectURL = URL.createObjectURL(file);

        const title = file.name
            .replace(/\.[^/.]+$/, "")
            .replace(/[_-]/g, " ");

        songs.push({
            title: title,
            artist: "Local File",
            file: objectURL,
            cover: "images/image1.jpg"
        });
    });

    createPlaylist();
    fileInput.value = "";
});


// ======================================
// HTML SAFETY
// ======================================

function escapeHTML(text) {
    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


// ======================================
// AUDIO ERROR
// ======================================

audio.addEventListener("error", () => {
    console.error(
        "Could not load:",
        songs[currentSong]?.file
    );
});


// ======================================
// START
// ======================================

audio.volume = 1;

loadSong();
createPlaylist();
