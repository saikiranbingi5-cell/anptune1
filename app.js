// ======================================================
// APTUNE 2.0
// GITHUB + SUPABASE STORAGE VERSION
// ======================================================


// ======================================================
// SUPABASE
// ======================================================

const SUPABASE_URL =
    "https://sushzctvlwljihmaokxl.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_JiiPzU-rD8MncK1JLnTCLg_RW7WF7cy";


const supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );


// ======================================================
// BUCKET NAMES
// ======================================================

const SONG_BUCKET = "songs";

const IMAGE_BUCKET = "images";


// ======================================================
// ELEMENTS
// ======================================================

const audio =
    document.getElementById("audio");

const songGrid =
    document.getElementById("songGrid");

const statusText =
    document.getElementById("status");

const searchInput =
    document.getElementById("searchInput");

const playBtn =
    document.getElementById("playBtn");

const nextBtn =
    document.getElementById("nextBtn");

const previousBtn =
    document.getElementById("previousBtn");

const shuffleBtn =
    document.getElementById("shuffleBtn");

const shuffleHeader =
    document.getElementById("shuffleHeader");

const repeatBtn =
    document.getElementById("repeatBtn");

const volume =
    document.getElementById("volume");

const progress =
    document.getElementById("progress");

const playerTitle =
    document.getElementById("playerTitle");

const playerArtist =
    document.getElementById("playerArtist");

const playerCover =
    document.getElementById("playerCover");


// ======================================================
// STATE
// ======================================================

let songs = [];

let filteredSongs = [];

let currentIndex = -1;

let isShuffle = false;

let repeatMode = false;

let likedSongs =
    JSON.parse(
        localStorage.getItem("aptune_likes") || "[]"
    );

let recentlyPlayed =
    JSON.parse(
        localStorage.getItem("aptune_recent") || "[]"
    );


// ======================================================
// DEFAULT COVER
// ======================================================

const DEFAULT_COVER =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg"
             width="500"
             height="500"
             viewBox="0 0 500 500">

            <rect width="500"
                  height="500"
                  fill="#17171d"/>

            <text
                x="50%"
                y="50%"
                dominant-baseline="middle"
                text-anchor="middle"
                font-size="100">
                🎧
            </text>

        </svg>
    `);


// ======================================================
// GET PUBLIC URL
// ======================================================

function getSongUrl(fileName) {

    return supabaseClient
        .storage
        .from(SONG_BUCKET)
        .getPublicUrl(fileName)
        .data
        .publicUrl;

}


function getImageUrl(fileName) {

    return supabaseClient
        .storage
        .from(IMAGE_BUCKET)
        .getPublicUrl(fileName)
        .data
        .publicUrl;

}


// ======================================================
// NORMALIZE NAME
// ======================================================

function normalizeName(name) {

    return name

        .toLowerCase()

        .replace(
            /\.[^/.]+$/,
            ""
        )

        .replace(
            /[_\-]+/g,
            " "
        )

        .replace(
            /\s+/g,
            " "
        )

        .trim();

}


// ======================================================
// CLEAN TITLE
// ======================================================

function cleanTitle(fileName) {

    return fileName

        .replace(
            /\.[^/.]+$/,
            ""
        )

        .replace(
            /[_\-]+/g,
            " "
        )

        .replace(
            /\s+/g,
            " "
        )

        .trim();

}


// ======================================================
// ARTIST EXTRACTION
// ======================================================

function getArtist(fileName) {

    const clean =
        cleanTitle(fileName);


    // Example:
    // Arijit Singh - Apna Bana Le

    if (clean.includes(" - ")) {

        const parts =
            clean.split(" - ");

        if (parts.length >= 2) {

            return parts[0].trim();

        }

    }


    return "Aptune";
}


// ======================================================
// FIND IMAGE
// ======================================================

async function findMatchingImage(
    songFile,
    imageFiles
) {

    const songName =
        normalizeName(songFile.name);


    // ------------------------------------------
    // EXACT MATCH
    // ------------------------------------------

    let image =
        imageFiles.find(
            file =>
                normalizeName(file.name) ===
                songName
        );


    if (image) {

        return getImageUrl(
            image.name
        );

    }


    // ------------------------------------------
    // PARTIAL MATCH
    // ------------------------------------------

    image =
        imageFiles.find(
            file => {

                const imageName =
                    normalizeName(
                        file.name
                    );

                return (
                    imageName.includes(songName) ||
                    songName.includes(imageName)
                );

            }
        );


    if (image) {

        return getImageUrl(
            image.name
        );

    }


    return DEFAULT_COVER;

}


// ======================================================
// LOAD FILES FROM SUPABASE
// ======================================================

async function loadSongs() {

    statusText.textContent =
        "Loading songs...";

    try {

        // ------------------------------------------
        // SONG FILES
        // ------------------------------------------

        const {
            data: songFiles,
            error: songError
        } =
            await supabaseClient
                .storage
                .from(SONG_BUCKET)
                .list("", {
                    limit: 1000,
                    sortBy: {
                        column: "name",
                        order: "asc"
                    }
                });


        if (songError) {

            throw songError;

        }


        // ------------------------------------------
        // IMAGE FILES
        // ------------------------------------------

        const {
            data: imageFiles,
            error: imageError
        } =
            await supabaseClient
                .storage
                .from(IMAGE_BUCKET)
                .list("", {
                    limit: 1000,
                    sortBy: {
                        column: "name",
                        order: "asc"
                    }
                });


        if (imageError) {

            console.warn(
                "Image loading error:",
                imageError
            );

        }


        const validImages =
            (imageFiles || [])
                .filter(
                    file =>
                        /\.(jpg|jpeg|png|webp|gif)$/i
                            .test(file.name)
                );


        // ------------------------------------------
        // CREATE SONG OBJECTS
        // ------------------------------------------

        const validAudio =
            (songFiles || [])
                .filter(
                    file =>
                        /\.(mp3|wav|ogg|m4a|aac|flac)$/i
                            .test(file.name)
                );


        songs = [];


        for (
            const file
            of validAudio
        ) {

            const song = {

                id:
                    file.name,

                filename:
                    file.name,

                title:
                    cleanTitle(
                        file.name
                    ),

                artist:
                    getArtist(
                        file.name
                    ),

                url:
                    getSongUrl(
                        file.name
                    ),

                image:
                    await findMatchingImage(
                        file,
                        validImages
                    )

            };


            songs.push(song);

        }


        filteredSongs =
            [...songs];


        // ------------------------------------------
        // DISPLAY
        // ------------------------------------------

        renderSongs(
            filteredSongs
        );


        if (songs.length === 0) {

            statusText.textContent =
                "No songs found. Check your Supabase songs bucket.";

        } else {

            statusText.textContent =
                `${songs.length} songs available`;

        }


    } catch (error) {

        console.error(
            "Aptune loading error:",
            error
        );


        statusText.textContent =
            "Unable to load songs from Supabase.";

    }

}


// ======================================================
// RENDER SONGS
// ======================================================

function renderSongs(list) {

    songGrid.innerHTML = "";


    if (!list.length) {

        songGrid.innerHTML = `

            <div class="empty">

                🎵<br><br>

                No songs found.

            </div>

        `;

        return;

    }


    list.forEach(
        (song, index) => {

            const originalIndex =
                songs.indexOf(song);


            const isLiked =
                likedSongs.includes(
                    song.id
                );


            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "song-card";


            card.innerHTML = `

                <div class="song-image-wrapper">

                    <img
                        class="song-image"
                        src="${escapeAttribute(song.image)}"
                        alt=""
                        loading="lazy"
                        onerror="this.src='${DEFAULT_COVER}'"
                    >

                    <button
                        class="like-button ${
                            isLiked
                                ? "liked"
                                : ""
                        }"
                        data-like="${escapeAttribute(song.id)}"
                    >
                        ${
                            isLiked
                                ? "♥"
                                : "♡"
                        }
                    </button>

                    <button
                        class="card-play"
                    >
                        ▶
                    </button>

                </div>

                <div class="song-info">

                    <div class="song-title">
                        ${escapeHTML(song.title)}
                    </div>

                    <div class="song-artist">
                        ${escapeHTML(song.artist)}
                    </div>

                </div>

            `;


            // --------------------------------------
            // PLAY
            // --------------------------------------

            card
                .querySelector(".card-play")
                .addEventListener(
                    "click",
                    event => {

                        event.stopPropagation();

                        playSong(
                            originalIndex
                        );

                    }
                );


            card.addEventListener(
                "click",
                () => {

                    playSong(
                        originalIndex
                    );

                }
            );


            // --------------------------------------
            // LIKE
            // --------------------------------------

            card
                .querySelector(".like-button")
                .addEventListener(
                    "click",
                    event => {

                        event.stopPropagation();

                        toggleLike(
                            song.id
                        );

                    }
                );


            songGrid.appendChild(
                card
            );

        }
    );

}


// ======================================================
// PLAY SONG
// ======================================================

function playSong(index) {

    if (
        index < 0 ||
        index >= songs.length
    ) {

        return;

    }


    currentIndex =
        index;


    const song =
        songs[currentIndex];


    audio.src =
        song.url;


    audio.load();


    playerTitle.textContent =
        song.title;


    playerArtist.textContent =
        song.artist;


    playerCover.src =
        song.image ||
        DEFAULT_COVER;


    audio.play()
        .then(
            () => {

                playBtn.textContent =
                    "❚❚";

            }
        )
        .catch(
            error => {

                console.error(
                    "Playback error:",
                    error
                );

            }
        );


    addRecentlyPlayed(
        song
    );

}


// ======================================================
// PLAY / PAUSE
// ======================================================

playBtn.addEventListener(
    "click",
    () => {

        if (
            currentIndex === -1
        ) {

            if (songs.length) {

                playSong(0);

            }

            return;

        }


        if (audio.paused) {

            audio.play();

        } else {

            audio.pause();

        }

    }
);


audio.addEventListener(
    "play",
    () => {

        playBtn.textContent =
            "❚❚";

    }
);


audio.addEventListener(
    "pause",
    () => {

        playBtn.textContent =
            "▶";

    }
);


// ======================================================
// NEXT
// ======================================================

function nextSong() {

    if (!songs.length) {

        return;

    }


    let nextIndex;


    if (isShuffle) {

        nextIndex =
            Math.floor(
                Math.random() *
                songs.length
            );


        if (
            songs.length > 1 &&
            nextIndex === currentIndex
        ) {

            nextIndex =
                (
                    nextIndex + 1
                ) %
                songs.length;

        }

    } else {

        nextIndex =
            (
                currentIndex + 1
            ) %
            songs.length;

    }


    playSong(
        nextIndex
    );

}


nextBtn.addEventListener(
    "click",
    nextSong
);


// ======================================================
// PREVIOUS
// ======================================================

function previousSong() {

    if (!songs.length) {

        return;

    }


    // If song already played more than 3 sec,
    // restart it.

    if (
        audio.currentTime > 3
    ) {

        audio.currentTime =
            0;

        return;

    }


    const previousIndex =
        currentIndex <= 0
            ? songs.length - 1
            : currentIndex - 1;


    playSong(
        previousIndex
    );

}


previousBtn.addEventListener(
    "click",
    previousSong
);


// ======================================================
// AUTO NEXT
// ======================================================

audio.addEventListener(
    "ended",
    () => {

        if (repeatMode) {

            audio.currentTime =
                0;

            audio.play();

            return;

        }


        nextSong();

    }
);


// ======================================================
// SHUFFLE
// ======================================================

function toggleShuffle() {

    isShuffle =
        !isShuffle;


    shuffleBtn.style.opacity =
        isShuffle
            ? "1"
            : ".55";


    shuffleHeader.style.opacity =
        isShuffle
            ? "1"
            : ".55";

}


shuffleBtn.addEventListener(
    "click",
    toggleShuffle
);


shuffleHeader.addEventListener(
    "click",
    toggleShuffle
);


// ======================================================
// REPEAT
// ======================================================

repeatBtn.addEventListener(
    "click",
    () => {

        repeatMode =
            !repeatMode;


        repeatBtn.style.opacity =
            repeatMode
                ? "1"
                : ".55";

    }
);


// ======================================================
// VOLUME
// ======================================================

volume.addEventListener(
    "input",
    () => {

        audio.volume =
            Number(
                volume.value
            );

    }
);


// ======================================================
// PROGRESS
// ======================================================

audio.addEventListener(
    "timeupdate",
    () => {

        if (
            !audio.duration
        ) {

            return;

        }


        progress.value =
            (
                audio.currentTime /
                audio.duration
            ) *
            100;

    }
);


progress.addEventListener(
    "input",
    () => {

        if (
            !audio.duration
        ) {

            return;

        }


        audio.currentTime =
            (
                Number(
                    progress.value
                ) / 100
            ) *
            audio.duration;

    }
);


// ======================================================
// SEARCH
// ======================================================

searchInput.addEventListener(
    "input",
    () => {

        const query =
            searchInput.value
                .toLowerCase()
                .trim();


        if (!query) {

            filteredSongs =
                [...songs];

        } else {

            filteredSongs =
                songs.filter(
                    song =>

                        song.title
                            .toLowerCase()
                            .includes(query)

                        ||

                        song.artist
                            .toLowerCase()
                            .includes(query)

                );

        }


        renderSongs(
            filteredSongs
        );

    }
);


// ======================================================
// LIKES
// ======================================================

function toggleLike(id) {

    if (
        likedSongs.includes(id)
    ) {

        likedSongs =
            likedSongs.filter(
                item =>
                    item !== id
            );

    } else {

        likedSongs.push(id);

    }


    localStorage.setItem(
        "aptune_likes",
        JSON.stringify(
            likedSongs
        )
    );


    renderSongs(
        filteredSongs
    );

}


// ======================================================
// RECENTLY PLAYED
// ======================================================

function addRecentlyPlayed(song) {

    recentlyPlayed =
        recentlyPlayed.filter(
            item =>
                item.id !== song.id
        );


    recentlyPlayed.unshift(
        song
    );


    recentlyPlayed =
        recentlyPlayed.slice(
            0,
            20
        );


    localStorage.setItem(
        "aptune_recent",
        JSON.stringify(
            recentlyPlayed
        )
    );

}


// ======================================================
// KEYBOARD CONTROLS
// ======================================================

document.addEventListener(
    "keydown",
    event => {

        // Space = play/pause

        if (
            event.code === "Space" &&
            event.target.tagName !== "INPUT"
        ) {

            event.preventDefault();

            playBtn.click();

        }


        // Arrow Right

        if (
            event.code === "ArrowRight"
        ) {

            nextSong();

        }


        // Arrow Left

        if (
            event.code === "ArrowLeft"
        ) {

            previousSong();

        }

    }
);


// ======================================================
// ESCAPE HTML
// ======================================================

function escapeHTML(value) {

    return String(value)
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


// ======================================================
// ESCAPE ATTRIBUTE
// ======================================================

function escapeAttribute(value) {

    return escapeHTML(
        value
    );

}


// ======================================================
// START APTUNE
// ======================================================

audio.volume =
    1;


loadSongs();