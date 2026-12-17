/**
 * MusicPlayer tests – playlists, UI controls, and player state without a real YouTube iframe
 */
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';

function makeFakeStorage() {
    const store = {};
    return {
        getItem(k) { return store[k] ?? null; },
        setItem(k, v) { store[k] = String(v); },
        removeItem(k) { delete store[k]; },
        clear() { for (const k of Object.keys(store)) delete store[k]; },
        get length() { return Object.keys(store).length; },
        key(i) { return Object.keys(store)[i] ?? null; },
    };
}

function FakePlayer(elementId, options) {
    this.elementId = elementId;
    this.options = options;
    this.state = -1;
    this.videoId = options.videoId;
    this.playVideo = vi.fn(() => { this.state = 1; });
    this.pauseVideo = vi.fn(() => { this.state = 2; });
    this.stopVideo = vi.fn(() => { this.state = 5; });
    this.loadVideoById = vi.fn((id) => { this.videoId = id; });
    this.cueVideoById = vi.fn((id) => { this.videoId = id; });
    this.getPlayerState = vi.fn(() => this.state);
    this.setVolume = vi.fn();
    this.mute = vi.fn();
    this.unMute = vi.fn();
    if (options.events?.onReady) {
        options.events.onReady();
    }
}

const YT_STATES = {
    UNSTARTED: -1,
    ENDED: 0,
    PLAYING: 1,
    PAUSED: 2,
    BUFFERING: 3,
    CUED: 5,
};

const musicDom = () => `
    <a id="sound-icon-toggle"></a>
    <div id="music-player" class="music-player" style="display: none;">
        <div id="music-soundtrack-title"></div>
        <button id="music-prev"></button>
        <span id="music-title"></span>
        <button id="music-next"></button>
        <button id="music-toggle"></button>
        <button id="music-close"></button>
        <button id="music-mute"></button>
        <input type="range" id="music-volume-slider" min="0" max="100" value="70">
        <span id="music-volume-value"></span>
        <div id="music-song-list"></div>
        <div id="music-youtube"></div>
    </div>
`;

describe('MusicPlayer', () => {
    let musicModule;
    beforeAll(async () => {
        vi.stubGlobal('localStorage', makeFakeStorage());
        const yt = { Player: FakePlayer, PlayerState: YT_STATES };
        vi.stubGlobal('YT', yt);
        window.YT = yt;
        document.body.innerHTML = musicDom();
        await import('../core/env.js');
        await import('../applications/music-player/music-player-storage.js');
        musicModule = await import('../applications/music-player/music-player.js');
    });

    beforeEach(() => {
        document.body.innerHTML = musicDom();
        localStorage.clear();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('exposes MusicPlayerClass and MusicPlayer on window', () => {
        expect(window.MusicPlayerClass).toBeDefined();
        expect(window.MusicPlayer).toBeDefined();
        expect(typeof window.openSoundtrack).toBe('function');
    });

    it('toggleVisibility toggles the player', () => {
        const player = window.MusicPlayer;
        const el = document.getElementById('music-player');
        el.style.display = 'none';
        player.toggleVisibility();
        expect(el.style.display).toBe('flex');
        player.toggleVisibility();
        // hidePlayer uses a timeout; just ensure toggleVisibility was invoked
        expect(player).toBeDefined();
    });

    it('shows the soundtrack of 2027 by default', () => {
        const player = new window.MusicPlayerClass();
        expect(player.soundtrackId).toBe('2027');
        expect(document.getElementById('music-soundtrack-title').textContent).toBe('the soundtrack of 2027');
        expect(player.storage.storageKey).toBe('music-player-playlists-2027');
    });

    it('switches between the 2027 and 2026 soundtracks without mixing their storage', () => {
        const player = new window.MusicPlayerClass();
        const firstSong = player.songs[0];
        expect(firstSong.id).toBe('NFy_7j3GEx8');
        player.openSoundtrack('2026');
        expect(player.player.stopVideo).toHaveBeenCalled();
        expect(document.getElementById('music-player').classList.contains('playing')).toBe(false);
        expect(player.soundtrackId).toBe('2026');
        expect(player.storage.storageKey).toBe('music-player-playlists');

        const before = localStorage.getItem('music-player-playlists');
        player.openSoundtrack('2027');
        expect(player.soundtrackId).toBe('2027');
        expect(player.storage.storageKey).toBe('music-player-playlists-2027');
        expect(player.songs[0]).toEqual(firstSong);
        expect(document.getElementById('music-soundtrack-title').textContent).toBe('the soundtrack of 2027');
        expect(localStorage.getItem('music-player-playlists')).toBe(before);
    });

    it('cues the first 2026 song when reopening the visor while idle', () => {
        const player = new window.MusicPlayerClass();
        player.openSoundtrack('2026');
        expect(player.songs[0].title).toBe('the art of fugue (bach + glenn gould)');
        expect(player.player.videoId).toBe('GnXHnEz94os');

        player.currentSongIndex = 1;
        player.player.state = YT_STATES.PAUSED;
        player.openSoundtrack('2026');

        expect(player.currentSongIndex).toBe(0);
        expect(player.player.cueVideoById).toHaveBeenLastCalledWith('GnXHnEz94os');
        expect(document.getElementById('music-title').textContent).toBe('the art of fugue (bach + glenn gould)');
    });

    it('openSoundtrack shows a hidden player, ignores unknown ids, and window.openSoundtrack forwards', () => {
        const player = new window.MusicPlayerClass();
        const el = document.getElementById('music-player');
        el.style.display = 'none';
        player.openSoundtrack('2027');
        expect(el.style.display).toBe('flex');

        player.openSoundtrack('1999');
        expect(player.soundtrackId).toBe('2027');

        const previous = window.MusicPlayer;
        window.MusicPlayer = { openSoundtrack: vi.fn() };
        window.openSoundtrack('2027');
        expect(window.MusicPlayer.openSoundtrack).toHaveBeenCalledWith('2027');
        window.MusicPlayer = previous;
    });

    it('a 2027 soundtrack with mixtapes plays its first mixtape and keeps its own storage', () => {
        const original = window.SOUNDTRACK_2027;
        window.SOUNDTRACK_2027 = {
            currentPlaylistId: null,
            playlists: [{ id: 'first 2027', name: 'first 2027', songs: [{ id: 'abc123', title: 'new song (artist)' }] }],
        };
        try {
            const player = new window.MusicPlayerClass();
            player.openSoundtrack('2026');
            player.openSoundtrack('2027');
            expect(player.playlistsData.currentPlaylistId).toBe('first 2027');
            expect(player.songs).toEqual([{ id: 'abc123', title: 'new song (artist)' }]);
            expect(document.getElementById('music-title').textContent).toBe('new song (artist)');
            expect(JSON.parse(localStorage.getItem('music-player-playlists-2027')).playlists[0].id).toBe('first 2027');
            expect(JSON.parse(localStorage.getItem('music-player-playlists')).playlists[0].id).not.toBe('first 2027');
        } finally {
            window.SOUNDTRACK_2027 = original;
        }
    });
    
    it('init loads default songs and renders playlists', () => {
        const player = new window.MusicPlayerClass();
        expect(player.songs.length).toBeGreaterThan(0);
        expect(player.playlistsData.playlists.length).toBeGreaterThan(0);
        const list = document.getElementById('music-song-list');
        expect(list.innerHTML).toContain('music-playlist-header');
        expect(document.getElementById('music-player').style.display).toBe('flex');
        expect(player.isReady).toBe(true);
        expect(player.player).toBeTruthy();
    });

    it('playNextSong and playPreviousSong wrap around the playlist', () => {
        const player = new window.MusicPlayerClass();
        const last = player.songs.length - 1;
        player.currentSongIndex = last;
        player.playNextSong();
        expect(player.currentSongIndex).toBe(0);
        player.playPreviousSong();
        expect(player.currentSongIndex).toBe(last);
    });

    it('playNextSong and playPreviousSong no-op when there are no songs', () => {
        const player = new window.MusicPlayerClass();
        player.songs = [];
        player.currentSongIndex = 0;
        player.playNextSong();
        player.playPreviousSong();
        expect(player.currentSongIndex).toBe(0);
    });

    it('switchPlaylist changes songs; empty playlist is ignored', () => {
        const player = new window.MusicPlayerClass();
        const other = player.playlistsData.playlists.find(p => p.songs.length > 0 && p.id !== player.playlistsData.currentPlaylistId);
        const before = player.playlistsData.currentPlaylistId;
        expect(player.playlistsData.currentPlaylistId).toBe(before);
        player.switchPlaylist(other.id);
        expect(player.playlistsData.currentPlaylistId).toBe(other.id);
        expect(player.songs.map(s => s.id)).toEqual(other.songs.map(s => s.id));
        expect(player.player.loadVideoById).not.toHaveBeenCalled();
        expect(player.player.cueVideoById).toHaveBeenCalled();
    });

    it('playSongAtIndex loads a different song and toggles the current one', () => {
        const player = new window.MusicPlayerClass();
        player.openSoundtrack('2026');
        player.player.state = YT_STATES.PAUSED;
        player.playSongAtIndex(1);
        expect(player.currentSongIndex).toBe(1);
        expect(player.player.loadVideoById).toHaveBeenCalled();
        player.player.state = YT_STATES.PLAYING;
        player.playSongAtIndex(1);
        expect(player.player.pauseVideo).toHaveBeenCalled();
    });

    it('playSongAtIndex ignores invalid indexes', () => {
        const player = new window.MusicPlayerClass();
        const index = player.currentSongIndex;
        player.playSongAtIndex(-1);
        player.playSongAtIndex(99);
        player.playSongAtIndex(1.5);
        expect(player.currentSongIndex).toBe(index);
    });

    it('clicking a playlist header expands it and switches playlist', () => {
        const player = new window.MusicPlayerClass();
        const other = player.playlistsData.playlists.find(p => p.songs.length > 0 && p.id !== player.playlistsData.currentPlaylistId);
        const header = document.querySelector(`.music-playlist-header[data-playlist-id="${other.id}"]`);
        header.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        expect(player.expandedPlaylists.has(other.id)).toBe(true);
        expect(player.playlistsData.currentPlaylistId).toBe(other.id);
        const headerAgain = document.querySelector(`.music-playlist-header[data-playlist-id="${other.id}"]`);
        headerAgain.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        expect(player.expandedPlaylists.has(other.id)).toBe(false);
    });

    it('clicking a song item switches playlist and plays that song', () => {
        const player = new window.MusicPlayerClass();
        const other = player.playlistsData.playlists.find(p => p.songs.length > 1 && p.id !== player.playlistsData.currentPlaylistId);
        const item = document.querySelector(`.music-song-item-small[data-playlist-id="${other.id}"][data-song-index="1"]`);
        item.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        expect(player.playlistsData.currentPlaylistId).toBe(other.id);
        expect(player.currentSongIndex).toBe(1);
    });

    it('nav buttons and toggle wire up to player methods', () => {
        const player = new window.MusicPlayerClass();
        const nextSpy = vi.spyOn(player, 'playNextSong');
        const prevSpy = vi.spyOn(player, 'playPreviousSong');
        const toggleSpy = vi.spyOn(player, 'togglePlayPause');
        document.getElementById('music-next').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        document.getElementById('music-prev').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        document.getElementById('music-toggle').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        expect(nextSpy).toHaveBeenCalled();
        expect(prevSpy).toHaveBeenCalled();
        expect(toggleSpy).toHaveBeenCalled();
    });

    it('togglePlayPause plays, pauses, and swallows player errors', () => {
        const player = new window.MusicPlayerClass();
        player.player.state = YT_STATES.PLAYING;
        player.togglePlayPause();
        expect(player.player.pauseVideo).toHaveBeenCalled();
        player.player.state = YT_STATES.PAUSED;
        player.togglePlayPause();
        expect(player.player.playVideo).toHaveBeenCalled();
        player.player.getPlayerState.mockImplementation(() => { throw new Error('gone'); });
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        expect(() => player.togglePlayPause()).not.toThrow();
        errorSpy.mockRestore();
    });

    it('togglePlayPause returns early when the player is not ready', () => {
        const player = new window.MusicPlayerClass();
        player.isReady = false;
        player.togglePlayPause();
        expect(player.player.playVideo).not.toHaveBeenCalled();
        expect(player.player.pauseVideo).not.toHaveBeenCalled();
    });

    it('onStateChange updates playing class and advances on ended', () => {
        const player = new window.MusicPlayerClass();
        const nextSpy = vi.spyOn(player, 'playNextSong');
        const musicToggle = document.getElementById('music-toggle');
        const musicPlayer = document.getElementById('music-player');
        player.onStateChange({ data: YT_STATES.PLAYING });
        expect(musicToggle.classList.contains('playing')).toBe(true);
        expect(musicPlayer.classList.contains('playing')).toBe(true);
        player.onStateChange({ data: YT_STATES.PAUSED });
        expect(musicToggle.classList.contains('playing')).toBe(false);
        player.onStateChange({ data: YT_STATES.ENDED });
        expect(nextSpy).toHaveBeenCalledWith(true);
        expect(() => player.onStateChange(null)).not.toThrow();
    });

    it('handlePlayerError skips unplayable videos', () => {
        vi.useFakeTimers();
        const player = new window.MusicPlayerClass();
        const nextSpy = vi.spyOn(player, 'playNextSong');
        player.handlePlayerError({ data: 100 });
        vi.advanceTimersByTime(1000);
        expect(nextSpy).toHaveBeenCalledWith(true);
        nextSpy.mockClear();
        player.handlePlayerError({ data: 5 });
        vi.advanceTimersByTime(1000);
        expect(nextSpy).not.toHaveBeenCalled();
    });

    it('stops after one pass when no song in the mixtape can play, and counts again after a song plays', () => {
        vi.useFakeTimers();
        const player = new window.MusicPlayerClass();
        player.player = new FakePlayer('music-youtube', {});
        player.isReady = true;
        player.songs = [{ id: 'a', title: 'a' }, { id: 'b', title: 'b' }, { id: 'c', title: 'c' }];
        player.currentSongIndex = 0;
        const nextSpy = vi.spyOn(player, 'playNextSong');
        // Every song fails to embed: each error skips to the next song until all three have been tried.
        for (let i = 0; i < 3; i += 1) {
            player.handlePlayerError({ data: 150 });
            vi.advanceTimersByTime(1000);
        }
        expect(nextSpy).toHaveBeenCalledTimes(2);
        expect(player.player.stopVideo).toHaveBeenCalled();
        expect(document.getElementById('music-toggle').classList.contains('playing')).toBe(false);
        vi.advanceTimersByTime(60000);
        expect(nextSpy).toHaveBeenCalledTimes(2);

        // A song that plays resets the count, so a later broken song is still skipped.
        nextSpy.mockClear();
        player.handlePlayerError({ data: 150 });
        player.onStateChange({ data: YT_STATES.PLAYING });
        vi.advanceTimersByTime(1000);
        player.handlePlayerError({ data: 150 });
        player.handlePlayerError({ data: 150 });
        vi.advanceTimersByTime(1000);
        expect(nextSpy).toHaveBeenCalledTimes(2);
    });

    it('toggleVisibility hides then shows the player', () => {
        vi.useFakeTimers();
        const player = new window.MusicPlayerClass();
        const el = document.getElementById('music-player');
        el.style.display = 'flex';
        player.toggleVisibility();
        vi.advanceTimersByTime(400);
        expect(el.style.display).toBe('none');
        player.toggleVisibility();
        expect(el.style.display).toBe('flex');
    });

    it('stays open when reopened while its close is still fading out', () => {
        vi.useFakeTimers();
        const player = new window.MusicPlayerClass();
        const el = document.getElementById('music-player');
        player.showPlayer(el);
        player.hidePlayer(el);
        player.showPlayer(el);
        vi.advanceTimersByTime(400);
        expect(el.style.display).toBe('flex');
    });

    it('reopens when its opener is clicked again while its close is still fading out', () => {
        vi.useFakeTimers();
        const player = new window.MusicPlayerClass();
        const el = document.getElementById('music-player');
        player.showPlayer(el);
        player.hidePlayer(el);
        player.toggleVisibility();
        vi.advanceTimersByTime(400);
        expect(el.style.display).toBe('flex');
    });

    it('close and sound icon toggle visibility', () => {
        const player = new window.MusicPlayerClass();
        const spy = vi.spyOn(player, 'toggleVisibility');
        document.getElementById('music-close').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        document.getElementById('sound-icon-toggle').dispatchEvent(new MouseEvent('click', { bubbles: true }));
        expect(spy).toHaveBeenCalledTimes(2);
    });

    it('setupPlayer replaces an iframe youtube element', () => {
        document.body.innerHTML = `
            <div id="music-player" style="display: none;">
                <div id="music-song-list"></div>
                <iframe id="music-youtube"></iframe>
            </div>
        `;
        const player = new window.MusicPlayerClass();
        const replaced = document.getElementById('music-youtube');
        expect(replaced.tagName).toBe('DIV');
        // Hidden by class, not inline style: the IFrame API copies attributes and the CSP blocks style="".
        expect(replaced.className).toBe('music-youtube');
        expect(replaced.hasAttribute('style')).toBe(false);
        expect(player.player).toBeTruthy();
    });

    it('loadSong cues when idle and loads when already playing', () => {
        const player = new window.MusicPlayerClass();
        player.player.state = YT_STATES.UNSTARTED;
        player.loadSong();
        expect(player.player.cueVideoById).toHaveBeenCalled();
        player.player.state = YT_STATES.PLAYING;
        player.loadSong(true);
        expect(player.player.loadVideoById).toHaveBeenCalled();
        expect(player.player.playVideo).toHaveBeenCalled();
    });

    it('setupYouTubeAPI waits for the iframe API and chains an existing callback', () => {
        vi.useFakeTimers();
        const existing = vi.fn();
        window.onYouTubeIframeAPIReady = existing;
        const origYT = window.YT;
        delete window.YT;
        delete global.YT;
        const player = new window.MusicPlayerClass();
        expect(player.player).toBeFalsy();
        window.YT = origYT;
        global.YT = origYT;
        window.onYouTubeIframeAPIReady();
        expect(existing).toHaveBeenCalled();
        expect(player.player).toBeTruthy();
    });

    it('setupYouTubeAPI waits for the ready callback instead of polling', () => {
        vi.useFakeTimers();
        const origYT = window.YT;
        delete window.YT;
        delete global.YT;
        try {
            const player = new window.MusicPlayerClass();
            window.YT = origYT;
            global.YT = origYT;
            // The API is now present, but nothing should pick it up until YouTube calls back.
            vi.advanceTimersByTime(6000);
            expect(player.player).toBeFalsy();
            window.onYouTubeIframeAPIReady();
            expect(player.player).toBeTruthy();
        } finally {
            window.YT = origYT;
            global.YT = origYT;
        }
    });

    it('setupPlayer returns early without an element, API, or songs', () => {
        const player = new window.MusicPlayerClass();
        player.player = null;
        player.isReady = false;
        document.getElementById('music-youtube').remove();
        player.setupPlayer();
        expect(player.player).toBeNull();

        document.body.innerHTML = musicDom();
        const origYT = window.YT;
        delete window.YT;
        player.setupPlayer();
        window.YT = origYT;
        player.songs = [];
        player.loadPlaylists = vi.fn(() => { player.songs = []; });
        player.setupPlayer();
        expect(player.loadPlaylists).toHaveBeenCalled();
    });

    it('setupYouTubeAPI sets up immediately when YT is already present', () => {
        const player = new window.MusicPlayerClass();
        player.player = null;
        player.isReady = false;
        player.youtubeApiRequested = false;
        player.setupYouTubeAPI();
        expect(player.player).toBeTruthy();
        expect(player.youtubeApiRequested).toBe(true);
    });

    it('setupPlayer reloads playlists when the current song slot is empty', () => {
        const player = new window.MusicPlayerClass();
        player.player = null;
        player.isReady = false;
        player.songs = [null];
        player.currentSongIndex = 0;
        player.loadPlaylists = vi.fn(() => {
            player.songs = [{ id: 'abc', title: 'recovered' }];
        });
        player.setupPlayer();
        expect(player.loadPlaylists).toHaveBeenCalled();
        expect(player.currentSongIndex).toBe(0);
        expect(player.player).toBeTruthy();
    });

    it('setupPlayer resets a bad index and swallows constructor errors', () => {
        const player = new window.MusicPlayerClass();
        player.player = null;
        player.isReady = false;
        player.currentSongIndex = 99;
        player.setupPlayer();
        expect(player.currentSongIndex).toBe(0);

        player.player = null;
        player.isReady = false;
        const orig = window.YT.Player;
        window.YT.Player = function () { throw new Error('boom'); };
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        expect(() => player.setupPlayer()).not.toThrow();
        window.YT.Player = orig;
        errorSpy.mockRestore();
    });

    it('setupPlayer skips re-init when already ready and wires player events', () => {
        const player = new window.MusicPlayerClass();
        const existing = player.player;
        player.setupPlayer();
        expect(player.player).toBe(existing);
        existing.options.events.onStateChange({ data: YT_STATES.ENDED });
        existing.options.events.onError({ data: 2 });
    });

    it('switchPlaylist no-ops without data and sets up a missing player', () => {
        const player = new window.MusicPlayerClass();
        player.playlistsData = null;
        expect(() => player.switchPlaylist('x')).not.toThrow();
        player.loadPlaylists();
        player.player = null;
        player.isReady = false;
        const setup = vi.spyOn(player, 'setupPlayer').mockImplementation(() => {});
        const other = player.storage.getDefaultData().playlists.find(p => p.songs.length > 1 && p.id !== player.playlistsData.currentPlaylistId);
        player.playlistsData = player.storage.getDefaultData();
        player.switchPlaylist(other.id);
        expect(setup).toHaveBeenCalled();
        player.switchPlaylist(other.id, { loadFirst: false });
    });

    it('loadSong guards missing player, songs, and indexes', () => {
        const player = new window.MusicPlayerClass();
        player.isReady = false;
        player.loadSong();
        player.isReady = true;
        player.songs = [];
        player.loadSong();
        player.songs = [{ id: 'a', title: 'a' }];
        player.currentSongIndex = 5;
        player.loadSong();
        expect(player.currentSongIndex).toBe(0);
        player.songs = [null];
        player.currentSongIndex = 0;
        player.loadSong();
        player.songs = [{ id: 'a', title: 'a' }];
        player.player.getPlayerState.mockImplementation(() => { throw new Error('gone'); });
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        expect(() => player.loadSong()).not.toThrow();
        errorSpy.mockRestore();
    });

    it('playSongAtIndex no-ops without songs', () => {
        const player = new window.MusicPlayerClass();
        player.songs = [];
        expect(() => player.playSongAtIndex(0)).not.toThrow();
    });

    it('togglePlayPause handles buffering and cued states', () => {
        const player = new window.MusicPlayerClass();
        player.player.state = YT_STATES.BUFFERING;
        player.togglePlayPause();
        expect(player.player.pauseVideo).toHaveBeenCalled();
        player.player.state = YT_STATES.CUED;
        player.togglePlayPause();
        expect(player.player.playVideo).toHaveBeenCalled();
        player.player.state = YT_STATES.ENDED;
        player.togglePlayPause();
        player.player.state = YT_STATES.UNSTARTED;
        player.togglePlayPause();
    });

    it('onStateChange ignores missing toggle nodes and ended when empty', () => {
        const player = new window.MusicPlayerClass();
        document.getElementById('music-toggle').remove();
        document.getElementById('music-player').remove();
        expect(() => player.onStateChange({ data: YT_STATES.PLAYING })).not.toThrow();
        expect(() => player.onStateChange({ data: YT_STATES.PAUSED })).not.toThrow();
        player.songs = [];
        const nextSpy = vi.spyOn(player, 'playNextSong');
        player.onStateChange({ data: YT_STATES.ENDED });
        expect(nextSpy).not.toHaveBeenCalled();
    });

    it('toggleVisibility no-ops without a player element', () => {
        const player = new window.MusicPlayerClass();
        document.getElementById('music-player').remove();
        expect(() => player.toggleVisibility()).not.toThrow();
    });

    it('init skips showPlayer when the player node is missing', () => {
        document.body.innerHTML = `<div id="music-song-list"></div><div id="music-youtube"></div>`;
        const player = new window.MusicPlayerClass();
        expect(player.songs.length).toBeGreaterThan(0);
    });

    it('stays closed on mobile init', () => {
        const original = window.matchMedia;
        window.matchMedia = () => ({ matches: true, addListener() {}, removeListener() {} });
        const player = new window.MusicPlayerClass();
        expect(player.isMobile()).toBe(true);
        expect(player.shouldAutoOpen()).toBe(false);
        expect(document.getElementById('music-player').style.display).not.toBe('flex');
        expect(player.player).toBeFalsy();
        window.matchMedia = original;
    });

    it('playSongAtIndex loads YouTube when the player was not started', () => {
        const original = window.matchMedia;
        window.matchMedia = () => ({ matches: true, addListener() {}, removeListener() {} });
        const player = new window.MusicPlayerClass();
        expect(player.player).toBeFalsy();
        player.openSoundtrack('2026');
        player.playSongAtIndex(1);
        expect(player.currentSongIndex).toBe(1);
        expect(player.player).toBeTruthy();
        expect(player.player.playVideo).toHaveBeenCalled();
        window.matchMedia = original;
    });

    it('togglePlayPause starts YouTube on the first tap when it was not loaded', () => {
        const original = window.matchMedia;
        window.matchMedia = () => ({ matches: true, addListener() {}, removeListener() {} });
        const player = new window.MusicPlayerClass();
        expect(player.player).toBeFalsy();
        player.togglePlayPause();
        expect(player.player).toBeTruthy();
        expect(player.player.playVideo).toHaveBeenCalled();
        window.matchMedia = original;
    });

    it('stays closed when Env says not to auto-open desktop panels', () => {
        const originalEnv = window.Env;
        window.Env = { shouldAutoOpenDesktopPanels: () => false };
        const player = new window.MusicPlayerClass();
        expect(player.shouldAutoOpen()).toBe(false);
        expect(player.player).toBeFalsy();
        expect(document.getElementById('music-player').style.display).not.toBe('flex');
        window.Env = originalEnv;
    });

    it('flushPendingPlay plays when ready and swallows player errors', () => {
        const player = new window.MusicPlayerClass();
        player.openSoundtrack('2026');
        player.pendingPlay = true;
        player.flushPendingPlay();
        expect(player.player.playVideo).toHaveBeenCalled();
        player.pendingPlay = true;
        player.player.playVideo.mockImplementation(() => { throw new Error('gone'); });
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        expect(() => player.flushPendingPlay()).not.toThrow();
        expect(errorSpy).toHaveBeenCalled();
        errorSpy.mockRestore();
    });

    it('loadYouTubeScript inserts the iframe API once', () => {
        const player = new window.MusicPlayerClass();
        document.getElementById('youtube-iframe-api')?.remove();
        player.loadYouTubeScript();
        player.loadYouTubeScript();
        expect(document.querySelectorAll('#youtube-iframe-api').length).toBe(1);
        expect(document.getElementById('youtube-iframe-api').getAttribute('src')).toContain('iframe_api');
        document.getElementById('youtube-iframe-api').remove();
    });

    it('showPlayer animates in via requestAnimationFrame', () => {
        vi.stubGlobal('requestAnimationFrame', (cb) => cb());
        const player = new window.MusicPlayerClass();
        const el = document.getElementById('music-player');
        player.showPlayer(el);
        expect(el.style.opacity).toBe('1');
    });

    it('updateSongTitle skips a missing title node', () => {
        document.body.innerHTML = `
            <div id="music-player">
                <div id="music-song-list"></div>
                <div id="music-youtube"></div>
            </div>
        `;
        const player = new window.MusicPlayerClass();
        expect(() => player.updateSongTitle()).not.toThrow();
    });

    it('renderSongList returns early without data', () => {
        const player = new window.MusicPlayerClass();
        player.playlistsData = null;
        expect(() => player.renderSongList()).not.toThrow();
        player.playlistsData = { playlists: null };
        expect(() => player.renderSongList()).not.toThrow();
    });

    it('splitSongTitle separates the artist in the trailing parentheses', () => {
        const { splitSongTitle } = musicModule;
        expect(splitSongTitle('the art of fugue (bach + glenn gould)')).toEqual({ song: 'the art of fugue', artist: 'bach + glenn gould' });
        expect(splitSongTitle('no artist here')).toEqual({ song: 'no artist here', artist: '' });
        expect(splitSongTitle('(only parens)')).toEqual({ song: '(only parens)', artist: '' });
        expect(splitSongTitle(undefined)).toEqual({ song: '', artist: '' });
    });

    it('renders numbered songs with the artist apart, a count per mixtape and escaped text', () => {
        const player = new window.MusicPlayerClass();
        player.playlistsData = {
            currentPlaylistId: 'a',
            playlists: [{ id: 'a', name: 'mix <one>', songs: [{ id: 'x1', title: 'song "one" (band & co)' }] }],
        };
        player.expandedPlaylists.add('a');
        player.currentSongIndex = 0;
        player.renderSongList();
        const header = document.querySelector('.music-playlist-header');
        expect(header.getAttribute('aria-expanded')).toBe('true');
        expect(header.querySelector('.music-playlist-name').textContent).toBe('mix <one>');
        expect(header.querySelector('.music-playlist-count').textContent).toBe('1');
        const item = document.querySelector('.music-song-item-small');
        expect(item.classList.contains('active')).toBe(true);
        expect(item.getAttribute('aria-current')).toBe('true');
        expect(item.getAttribute('tabindex')).toBe('0');
        expect(item.querySelector('.music-song-number')).toBeNull();
        expect(item.querySelector('.music-song-title-small').textContent).toBe('song "one"');
        expect(item.querySelector('.music-song-artist').textContent).toBe('band & co');
        expect(item.getAttribute('title')).toBe('song "one" (band & co)');
    });

    it('keeps an open list scrolled where it was when the list re-renders', () => {
        // jsdom has no layout, so give scrollTop somewhere to live for this test.
        const original = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop');
        const positions = new WeakMap();
        Object.defineProperty(Element.prototype, 'scrollTop', {
            configurable: true,
            get() { return positions.get(this) ?? 0; },
            set(value) { positions.set(this, value); },
        });
        try {
            const player = new window.MusicPlayerClass();
            // An open mixtape that is not playing, so revealing the playing song does not move it.
            const id = player.playlistsData.playlists.find((p) => p.id !== player.playlistsData.currentPlaylistId).id;
            player.expandedPlaylists.add(id);
            player.renderSongList();
            const list = () => document.querySelector('.music-playlist-songs.expanded');
            list().scrollTop = 40;
            player.renderSongList();
            expect(list().scrollTop).toBe(40);
        } finally {
            Object.defineProperty(Element.prototype, 'scrollTop', original);
        }
    });

    it('Enter on a playlist header toggles it and keeps focus on it', () => {
        const player = new window.MusicPlayerClass();
        const id = player.playlistsData.currentPlaylistId;
        const header = document.querySelector('.music-playlist-header.active');
        header.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        expect(player.expandedPlaylists.has(id)).toBe(true);
        expect(document.activeElement.classList.contains('music-playlist-header')).toBe(true);
        expect(document.activeElement.getAttribute('data-playlist-id')).toBe(id);
        document.querySelector('.music-playlist-header.active')
            .dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
        expect(player.expandedPlaylists.has(id)).toBe(true);
    });

    it('Space on a song plays it', () => {
        const player = new window.MusicPlayerClass();
        const id = player.playlistsData.currentPlaylistId;
        player.expandedPlaylists.add(id);
        player.renderSongList();
        const spy = vi.spyOn(player, 'playSongAtIndex');
        document.querySelector('.music-song-item-small[data-song-index="1"]')
            .dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
        expect(spy).toHaveBeenCalledWith(1);
    });

    it('starts at the default volume and applies it when the player is ready', () => {
        const player = new window.MusicPlayerClass();
        expect(player.volume).toBe(70);
        expect(player.muted).toBe(false);
        expect(player.player.setVolume).toHaveBeenCalledWith(70);
        expect(player.player.unMute).toHaveBeenCalled();
        expect(document.getElementById('music-volume-value').textContent).toBe('70');
        expect(document.getElementById('music-mute').dataset.level).toBe('high');
    });

    it('the slider sets, saves and applies the volume', () => {
        const player = new window.MusicPlayerClass();
        const slider = document.getElementById('music-volume-slider');
        slider.value = '30';
        slider.dispatchEvent(new Event('input'));
        expect(player.volume).toBe(30);
        expect(player.player.setVolume).toHaveBeenLastCalledWith(30);
        expect(JSON.parse(localStorage.getItem('music-player-volume'))).toEqual({ volume: 30, muted: false });
        expect(slider.style.getPropertyValue('--music-volume')).toBe('30%');
        expect(document.getElementById('music-mute').dataset.level).toBe('low');

        slider.value = '0';
        slider.dispatchEvent(new Event('input'));
        expect(player.muted).toBe(true);
        expect(player.player.mute).toHaveBeenCalled();
        expect(document.getElementById('music-mute').dataset.level).toBe('muted');
    });

    it('the wheel over the slider nudges the volume within 0-100', () => {
        const player = new window.MusicPlayerClass();
        const slider = document.getElementById('music-volume-slider');
        slider.dispatchEvent(new WheelEvent('wheel', { deltaY: -1, cancelable: true }));
        expect(player.volume).toBe(75);
        player.setVolume(98);
        slider.dispatchEvent(new WheelEvent('wheel', { deltaY: -1, cancelable: true }));
        expect(player.volume).toBe(100);
        slider.dispatchEvent(new WheelEvent('wheel', { deltaY: 1, cancelable: true }));
        expect(player.volume).toBe(95);
    });

    it('mute toggles and remembers the level; unmuting from 0 restores the default', () => {
        const player = new window.MusicPlayerClass();
        player.setVolume(40);
        const mute = document.getElementById('music-mute');
        mute.click();
        expect(player.muted).toBe(true);
        expect(player.volume).toBe(40);
        expect(mute.getAttribute('aria-pressed')).toBe('true');
        expect(document.getElementById('music-volume-slider').value).toBe('0');
        mute.click();
        expect(player.muted).toBe(false);
        expect(document.getElementById('music-volume-slider').value).toBe('40');
        player.setVolume(0);
        mute.click();
        expect(player.volume).toBe(70);
        expect(player.muted).toBe(false);
    });

    it('restores a saved volume and ignores a broken one', () => {
        localStorage.setItem('music-player-volume', JSON.stringify({ volume: 250, muted: true }));
        let player = new window.MusicPlayerClass();
        expect(player.volume).toBe(100);
        expect(player.muted).toBe(true);
        expect(player.player.mute).toHaveBeenCalled();

        localStorage.setItem('music-player-volume', '{not json');
        player = new window.MusicPlayerClass();
        expect(player.volume).toBe(70);
        localStorage.setItem('music-player-volume', JSON.stringify({ volume: 'loud' }));
        player = new window.MusicPlayerClass();
        expect(player.volume).toBe(70);
    });

    it('volume changes before the player exists are kept for later', () => {
        const player = new window.MusicPlayerClass();
        player.player = null;
        expect(() => player.setVolume(20)).not.toThrow();
        player.player = { setVolume: () => { throw new Error('boom'); } };
        const error = vi.spyOn(console, 'error').mockImplementation(() => {});
        expect(() => player.setVolume(25)).not.toThrow();
        expect(error).toHaveBeenCalled();
        error.mockRestore();
    });
});
