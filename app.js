// ======================================================
// APTUNE 2.0
// SUPABASE STORAGE MUSIC PLAYER
// NO IMAGES BUCKET
// NO STORAGE LIST REQUIRED
// ======================================================


// ======================================================
// SUPABASE
// ======================================================

const SUPABASE_URL =
    "https://matltepixjduxxzohtcb.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_xX_BOT6rwN1WowFy-95j4w_7v48Bg-f";

const SONG_BUCKET = "songs";

const supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );


// ======================================================
// SONG FILES
// DIRECTLY FROM SUPABASE STORAGE
// ======================================================

const SONG_FILES = [

    "Abhi Na Jao Chhod Kar.mp3",

    "Arijit_Singh_Sachin-Jigar_-Apna_Bana_Le (1).mp3",

    "Finding Her.mp3",

    "Husn.mp3",

    "Once_Upon_A_Time_In_Mumbaai_Dobaara_-Ye_Tune_Kya_Kiya_Javed_Bashir.mp3",

    "Ranjha.mp3",

    "Tum Hi Ho.mp3"

];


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

let likedSongs =
    JSON.parse(
        localStorage.getItem("aptune_likes") || "[]"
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
        >

            <rect
                width="500"
                height="500"
                fill="#17171d"
            />

            <text
                x="250"
                y="270"
                text-anchor="middle"
                font-size="100"
            >
                🎧
            </text>

        </svg>
    `);


// ======================================================
// SUPABASE SONG URL
// ======================================================

function getSongURL(fileName) {

    const result =
        supabaseClient
            .storage
            .from(SONG_BUCKET)
            .getPublicUrl(fileName);

    console.log(
        "Song URL:",
        fileName,
        result.data.publicUrl
    );

    return result.data.publicUrl;
}


// ======================================================
// CLEAN TITLE
// ======================================================

function cleanTitle(fileName) {

    let title =
        fileName
            .replace(/\.[^/.]+$/, "")
            .replace(/_/g, " ")
            .replace(/-/g, " ")
            .replace(/\s+/g, " ")
            .trim();


    // Special cleanup

    title =
        title
            .replace(
                /Arijit Singh Sachin Jigar Apna Bana Le \(1\)/i,
                "Apna Bana Le"
            );


    title =
        title
            .replace(
                /Once Upon A Time In Mumbaai Dobaara Ye Tune Kya Kiya Javed Bashir/i,
                "Ye Tune Kya Kiya"
            );


    return title;
}


// ======================================================
// ARTIST
// ======================================================

function getArtist(fileName) {

    const lower =
        fileName.toLowerCase();


    if (
        lower.includes("apna_bana_le") ||
        lower.includes("apna bana le")
    ) {

        return "Arijit Singh";

    }


    if (
        lower.includes("ye_tune_kya_kiya")
    ) {

        return "Javed Bashir";

    }


    if (
        lower.includes("tum_hi_ho")
    ) {

        return "Arijit Singh";

    }


    if (
        lower.includes("husn")
    ) {

        return "Anuv Jain";

    }


    if (
        lower.includes("ranjha")
    ) {

        return "B Praak";

    }


    if (
        lower.includes("finding_her")
    ) {

        return "Kushagra";

    }


    return "Aptune";
}


// ======================================================
// CREATE SONG LIST
// ======================================================

function createSongs() {

    songs =
        SONG_FILES.map(
            fileName => {

                return {

                    id: fileName,

                    filename: fileName,

                    title:
                        cleanTitle(
                            fileName
                        ),

                    artist:
                        getArtist(
                            fileName
                        ),

                    url:
                        getSongURL(
                            fileName
                        ),

                    image:
                        DEFAULT_COVER

                };

            }
        );


    filteredSongs =
        [...songs];


    console.log(
        "APTUNE SONGS:",
        songs
    );


    renderSongs(
        filteredSongs
    );


    statusText.textContent =
        `${songs.length} songs loaded 🎵`;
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
// RENDER SONGS
// ======================================================

function renderSongs(list) {

    songGrid.innerHTML = "";


    if (!list.length) {

        songGrid.innerHTML = `

            <div class="empty">

                🎵

                <br><br>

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
                        src="${song.image}"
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

                    <div class="song-title">

                        ${escapeHTML(
                            song.title
                        )}

                    </div>


                    <div class="song-artist">

                        ${escapeHTML(
                            song.artist
                        )}

                    </div>

                </div>

            `;


            // PLAY BUTTON

            card
                .querySelector(
                    ".card-play"
                )
                .addEventListener(
                    "click",
                    event => {

                        event.stopPropagation();

                        playSong(
                            originalIndex
                        );

                    }
                );


            // LIKE BUTTON

            card
                .querySelector(
                    ".like-button"
                )
                .addEventListener(
                    "click",
                    event => {

                        event.stopPropagation();

                        toggleLike(
                            song.id
                        );

                    }
                );


            // CARD CLICK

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
        songs[index];


    console.log(
        "PLAYING:",
        song
    );


    audio.src =
        song.url;


    audio.load();


    playerTitle.textContent =
        song.title;


    playerArtist.textContent =
        song.artist;


    playerCover.src =
        song.image;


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
                    "Unable to play this song.";

            }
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
// AUDIO EVENTS
// ======================================================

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


audio.addEventListener(
    "error",
    () => {

        console.error(
            "AUDIO ERROR:",
            audio.error
        );

        statusText.textContent =
            "Song could not be loaded.";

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
// PREVIOUS
// ======================================================

function previousSong() {

    if (!songs.length) {
        return;
    }


    if (
        audio.currentTime > 3
    ) {

        audio.currentTime = 0;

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

            audio.currentTime = 0;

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
// KEYBOARD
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

            previousSong();

        }

    }
);


// ======================================================
// START APTUNE
// ======================================================

audio.volume = 1;

console.log(
    "================================="
);

console.log(
    "APTUNE STARTING"
);

console.log(
    "Supabase:",
    SUPABASE_URL
);

console.log(
    "Bucket:",
    SONG_BUCKET
);

console.log(
    "Files:",
    SONG_FILES
);

console.log(
    "================================="
);


createSongs();
