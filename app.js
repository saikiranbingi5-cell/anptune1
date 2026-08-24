// ======================================================
// APTUNE 2.0
// GITHUB + SUPABASE STORAGE
// SONGS ONLY VERSION
// ======================================================


// ======================================================
// SUPABASE
// ======================================================

const SUPABASE_URL =
    "https://matltepixjduxxzohtcb.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_xX_BOT6rwN1WowFy-95j4w_7v48Bg-f";

const SONG_BUCKET = "songs";


// ======================================================
// CREATE SUPABASE CLIENT
// ======================================================

const supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );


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

let shuffleMode = false;

let repeatMode = false;


// ======================================================
// LOCAL STORAGE
// ======================================================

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
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="500"
            height="500"
            viewBox="0 0 500 500"
        >

            <rect
                width="500"
                height="500"
                fill="#17171d"
            />

            <text
                x="250"
                y="275"
                text-anchor="middle"
                font-size="120"
            >
                🎧
            </text>

        </svg>
    `);


// ======================================================
// CHECK ELEMENTS
// ======================================================

console.log("======================================");
console.log("APTUNE STARTING");
console.log("======================================");

console.log(
    "Supabase URL:",
    SUPABASE_URL
);

console.log(
    "Song bucket:",
    SONG_BUCKET
);

console.log(
    "Supabase client:",
    supabaseClient
);


// ======================================================
// GET SONG PUBLIC URL
// ======================================================

function getSongURL(fileName) {

    const result =
        supabaseClient
            .storage
            .from(SONG_BUCKET)
            .getPublicUrl(fileName);

    console.log(
        "Generated URL:",
        fileName,
        result.data?.publicUrl
    );

    return result.data?.publicUrl || "";

}


// ======================================================
// CLEAN SONG TITLE
// ======================================================

function cleanTitle(fileName) {

    return fileName

        .replace(
            /\.[^/.]+$/,
            ""
        )

        .replace(
            /[_-]+/g,
            " "
        )

        .replace(
            /\s+/g,
            " "
        )

        .trim();

}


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
// LOAD SONGS
// ======================================================

async function loadSongs() {

    console.log("");
    console.log("======================================");
    console.log("LOADING SONGS");
    console.log("======================================");

    statusText.textContent =
        "Connecting to Aptune music library...";


    try {

        // ----------------------------------------------
        // LIST SUPABASE SONG BUCKET
        // ----------------------------------------------

        console.log(
            "Checking bucket:",
            SONG_BUCKET
        );


        const {
            data,
            error
        } =
            await supabaseClient
                .storage
                .from(SONG_BUCKET)
                .list(
                    "",
                    {
                        limit: 1000,
                        offset: 0,
                        sortBy: {
                            column: "name",
                            order: "asc"
                        }
                    }
                );


        // ----------------------------------------------
        // ERROR
        // ----------------------------------------------

        if (error) {

            console.error(
                "SUPABASE STORAGE ERROR:",
                error
            );


            statusText.textContent =
                "Supabase error: " +
                error.message;


            songGrid.innerHTML = `

                <div class="empty">

                    ❌<br><br>

                    <strong>Could not load songs</strong>

                    <br><br>

                    ${escapeHTML(
                        error.message
                    )}

                    <br><br>

                    Check that the public bucket is named:

                    <br>

                    <strong>songs</strong>

                </div>

            `;


            return;

        }


        // ----------------------------------------------
        // SHOW RAW RESPONSE
        // ----------------------------------------------

        console.log(
            "Supabase returned:",
            data
        );


        // ----------------------------------------------
        // NO FILES
        // ----------------------------------------------

        if (!data || data.length === 0) {

            console.warn(
                "Bucket exists but contains no files."
            );


            statusText.textContent =
                "No files found in songs bucket.";


            songGrid.innerHTML = `

                <div class="empty">

                    🎵<br><br>

                    <strong>No songs found</strong>

                    <br><br>

                    Put your MP3 files directly inside:

                    <br><br>

                    <strong>Storage → songs</strong>

                </div>

            `;


            return;

        }


        // ----------------------------------------------
        // FILTER AUDIO FILES
        // ----------------------------------------------

        const audioFiles =
            data.filter(
                file =>
                    /\.(mp3|wav|ogg|m4a|aac|flac)$/i
                        .test(file.name)
            );


        console.log(
            "All files:",
            data.length
        );

        console.log(
            "Audio files:",
            audioFiles.length
        );


        console.log(
            "Audio file list:",
            audioFiles
        );


        // ----------------------------------------------
        // NO AUDIO
        // ----------------------------------------------

        if (audioFiles.length === 0) {

            statusText.textContent =
                "Bucket found, but no audio files were detected.";


            songGrid.innerHTML = `

                <div class="empty">

                    🎵<br><br>

                    No MP3 files found.

                    <br><br>

                    Supported:

                    <br>

                    MP3 • WAV • OGG • M4A • AAC • FLAC

                </div>

            `;


            return;

        }


        // ----------------------------------------------
        // CREATE SONG OBJECTS
        // ----------------------------------------------

        songs =
            audioFiles.map(
                file => {

                    const publicURL =
                        getSongURL(
                            file.name
                        );


                    return {

                        id:
                            file.name,

                        filename:
                            file.name,

                        title:
                            cleanTitle(
                                file.name
                            ),

                        artist:
                            "Aptune",

                        url:
                            publicURL,

                        image:
                            DEFAULT_COVER

                    };

                }
            );


        // ----------------------------------------------
        // COPY TO FILTERED
        // ----------------------------------------------

        filteredSongs =
            [...songs];


        // ----------------------------------------------
        // RENDER
        // ----------------------------------------------

        renderSongs(
            filteredSongs
        );


        // ----------------------------------------------
        // STATUS
        // ----------------------------------------------

        statusText.textContent =
            `${songs.length} songs loaded 🎵`;


        console.log("");
        console.log(
            "======================================"
        );

        console.log(
            "APTUNE SONGS LOADED:",
            songs.length
        );

        console.log(
            "======================================"
        );


    } catch (error) {

        console.error(
            "APTUNE FATAL ERROR:",
            error
        );


        statusText.textContent =
            "Connection error: " +
            error.message;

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
        song => {

            const originalIndex =
                songs.indexOf(song);


            const liked =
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

                <div
                    class="song-image-wrapper"
                >

                    <img
                        class="song-image"
                        src="${DEFAULT_COVER}"
                        alt=""
                    >


                    <button
                        class="like-button ${
                            liked
                                ? "liked"
                                : ""
                        }"
                    >
                        ${
                            liked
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

                    <div
                        class="song-title"
                    >
                        ${escapeHTML(
                            song.title
                        )}
                    </div>


                    <div
                        class="song-artist"
                    >
                        ${escapeHTML(
                            song.artist
                        )}
                    </div>

                </div>

            `;


            // ------------------------------------------
            // PLAY BUTTON
            // ------------------------------------------

            const cardPlay =
                card.querySelector(
                    ".card-play"
                );


            cardPlay.addEventListener(
                "click",
                event => {

                    event.stopPropagation();

                    playSong(
                        originalIndex
                    );

                }
            );


            // ------------------------------------------
            // LIKE BUTTON
            // ------------------------------------------

            const likeButton =
                card.querySelector(
                    ".like-button"
                );


            likeButton.addEventListener(
                "click",
                event => {

                    event.stopPropagation();

                    toggleLike(
                        song.id
                    );

                }
            );


            // ------------------------------------------
            // CARD CLICK
            // ------------------------------------------

            card.addEventListener(
                "click",
                () => {

                    playSong(
                        originalIndex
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


    console.log(
        "Playing:",
        song.title
    );


    console.log(
        "Audio URL:",
        song.url
    );


    // ----------------------------------------------
    // SET AUDIO
    // ----------------------------------------------

    audio.src =
        song.url;


    audio.load();


    // ----------------------------------------------
    // PLAYER INFO
    // ----------------------------------------------

    playerTitle.textContent =
        song.title;


    playerArtist.textContent =
        song.artist;


    playerCover.src =
        DEFAULT_COVER;


    // ----------------------------------------------
    // PLAY
    // ----------------------------------------------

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
                    "PLAYBACK ERROR:",
                    error
                );


                statusText.textContent =
                    "Cannot play this song. Check Supabase Storage permissions.";

            }
        );


    // ----------------------------------------------
    // RECENTLY PLAYED
    // ----------------------------------------------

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

            if (songs.length > 0) {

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


// ======================================================
// AUDIO PLAY
// ======================================================

audio.addEventListener(
    "play",
    () => {

        playBtn.textContent =
            "❚❚";

    }
);


// ======================================================
// AUDIO PAUSE
// ======================================================

audio.addEventListener(
    "pause",
    () => {

        playBtn.textContent =
            "▶";

    }
);


// ======================================================
// AUDIO ERROR
// ======================================================

audio.addEventListener(
    "error",
    () => {

        console.error(
            "AUDIO ERROR:",
            audio.error
        );


        statusText.textContent =
            "Audio could not be loaded.";

    }
);


// ======================================================
// NEXT SONG
// ======================================================

function nextSong() {

    if (!songs.length) {

        return;

    }


    let nextIndex;


    if (shuffleMode) {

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
// PREVIOUS SONG
// ======================================================

previousBtn.addEventListener(
    "click",
    () => {

        if (!songs.length) {

            return;

        }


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

    shuffleMode =
        !shuffleMode;


    const opacity =
        shuffleMode
            ? "1"
            : ".55";


    shuffleBtn.style.opacity =
        opacity;


    shuffleHeader.style.opacity =
        opacity;


    console.log(
        "Shuffle:",
        shuffleMode
    );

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


        console.log(
            "Repeat:",
            repeatMode
        );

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
            !audio.duration ||
            !isFinite(audio.duration)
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


// ======================================================
// PROGRESS SEEK
// ======================================================

progress.addEventListener(
    "input",
    () => {

        if (
            !audio.duration ||
            !isFinite(audio.duration)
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
// LIKE SONG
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

        if (
            event.code === "Space" &&
            event.target.tagName !== "INPUT"
        ) {

            event.preventDefault();

            playBtn.click();

        }


        if (
            event.code === "ArrowRight"
        ) {

            nextSong();

        }


        if (
            event.code === "ArrowLeft"
        ) {

            previousBtn.click();

        }

    }
);


// ======================================================
// INITIAL VOLUME
// ======================================================

audio.volume = 1;


// ======================================================
// START APTUNE
// ======================================================

loadSongs();
