import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { User } from './users.model';
import { getModelToken } from '@nestjs/sequelize';
import { UserBlockedArtists } from './user-blocked-artists.model';
import { UserFavouriteAlbums } from './user-favourite-albums.model';
import { UserFavouriteTracks } from './user-favourite-tracks.model';
import { UserFavouritePlaylists } from './user-favourite-playlists.model';
import { FilesService } from '../files/files.service';
import { AlbumsService } from '../albums/albums.service';
import { TracksService } from '../tracks/tracks.service';
import { PlaylistsService } from '../playlists/playlists.service';
import { ArtistsService } from '../artists/artists.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { HttpException, NotFoundException } from '@nestjs/common';
import { Op } from 'sequelize';

describe('UsersService', () => {
    let service: UsersService;
    let userRepository: any;
    let userBlockedArtistsRepository: any;
    let userFavouriteAlbumsRepository: any;
    let userFavouriteTracksRepository: any;
    let userFavouritePlaylistsRepository: any;
    let filesService: any;
    let albumsService: any;
    let tracksService: any;
    let playlistsService: any;
    let artistsService: any;

    const mockUserRepository = {
        create: jest.fn(),
        update: jest.fn(),
        findAll: jest.fn(),
        findByPk: jest.fn(),
        findOne: jest.fn(),
        scope: jest.fn().mockReturnThis(),
    };

    const mockUserBlockedArtistsRepository = {
        create: jest.fn(),
        destroy: jest.fn(),
    };

    const mockUserFavouriteAlbumsRepository = {
        create: jest.fn(),
        destroy: jest.fn(),
    };

    const mockUserFavouriteTracksRepository = {
        create: jest.fn(),
        destroy: jest.fn(),
    };

    const mockUserFavouritePlaylistsRepository = {
        create: jest.fn(),
        destroy: jest.fn(),
    };

    const mockFilesService = {
        createFile: jest.fn(),
    };

    const mockAlbumsService = {
        getAlbumById: jest.fn(),
    };

    const mockTracksService = {
        getTrackById: jest.fn(),
    };

    const mockPlaylistsService = {
        getPlaylistById: jest.fn(),
    };

    const mockArtistsService = {
        getArtistById: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UsersService,
                {
                    provide: getModelToken(User),
                    useValue: mockUserRepository,
                },
                {
                    provide: getModelToken(UserBlockedArtists),
                    useValue: mockUserBlockedArtistsRepository,
                },
                {
                    provide: getModelToken(UserFavouriteAlbums),
                    useValue: mockUserFavouriteAlbumsRepository,
                },
                {
                    provide: getModelToken(UserFavouriteTracks),
                    useValue: mockUserFavouriteTracksRepository,
                },
                {
                    provide: getModelToken(UserFavouritePlaylists),
                    useValue: mockUserFavouritePlaylistsRepository,
                },
                {
                    provide: FilesService,
                    useValue: mockFilesService,
                },
                {
                    provide: AlbumsService,
                    useValue: mockAlbumsService,
                },
                {
                    provide: TracksService,
                    useValue: mockTracksService,
                },
                {
                    provide: PlaylistsService,
                    useValue: mockPlaylistsService,
                },
                {
                    provide: ArtistsService,
                    useValue: mockArtistsService,
                },
            ],
        }).compile();

        service = await module.resolve<UsersService>(UsersService);
        userRepository = await module.resolve(getModelToken(User));
        userBlockedArtistsRepository = await module.resolve(getModelToken(UserBlockedArtists));
        userFavouriteAlbumsRepository = await module.resolve(getModelToken(UserFavouriteAlbums));
        userFavouriteTracksRepository = await module.resolve(getModelToken(UserFavouriteTracks));
        userFavouritePlaylistsRepository = await module.resolve(getModelToken(UserFavouritePlaylists));
        filesService = await module.resolve(FilesService);
        albumsService = await module.resolve(AlbumsService);
        tracksService = await module.resolve(TracksService);
        playlistsService = await module.resolve(PlaylistsService);
        artistsService = await module.resolve(ArtistsService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('createUser', () => {
        it('should create a user', async () => {
            const createUserDto: CreateUserDto = {
                username: 'testuser',
                password: 'password123',
                firstname: "testusername"
            };
            const expectedUser = { id: 1, ...createUserDto };
            
            mockUserRepository.create.mockResolvedValue(expectedUser);
            
            const result = await service.createUser(createUserDto);
            
            expect(mockUserRepository.create).toHaveBeenCalledWith(createUserDto);
            expect(result).toEqual(expectedUser);
        });
    });

    describe('updateUser', () => {
        it('should update a user', async () => {
            const user = { id: 1, username: 'oldusername' };
            const updateUserDto: UpdateUserDto = { username: 'newusername' };
            const updatedUser = { id: 1, username: 'newusername' };
            
            mockUserRepository.findOne.mockResolvedValue(null);
            mockUserRepository.update.mockResolvedValue([1, [updatedUser]]);
            
            const result = await service.updateUser(user, updateUserDto, null);
            
            expect(mockUserRepository.update).toHaveBeenCalledWith(
                updateUserDto,
                { where: { id: user.id }, returning: true }
            );
            expect(result).toEqual(updatedUser);
        });

        it('should throw an error if username already exists', async () => {
            const user = { id: 1, username: 'oldusername' };
            const updateUserDto: UpdateUserDto = { username: 'existingusername' };
            const existingUser = { id: 2, username: 'existingusername' };
            
            mockUserRepository.findOne.mockResolvedValue(existingUser);
            
            await expect(service.updateUser(user, updateUserDto, null))
                .rejects
                .toThrow(HttpException);
            
            expect(mockUserRepository.update).not.toHaveBeenCalled();
        });

        it('should update user with avatar', async () => {
            const user = { id: 1, username: 'testuser' };
            const updateUserDto: UpdateUserDto = { username: 'testuser' };
            const image = { filename: 'test.jpg' };
            const avatarURL = 'uploads/images/test.jpg';
            const updatedUser = { id: 1, username: 'testuser', avatarURL };
            
            mockFilesService.createFile.mockResolvedValue(avatarURL);
            mockUserRepository.update.mockResolvedValue([1, [updatedUser]]);
            
            const result = await service.updateUser(user, updateUserDto, image);
            
            expect(mockFilesService.createFile).toHaveBeenCalled();
            expect(mockUserRepository.update).toHaveBeenCalledWith(
                { ...updateUserDto, avatarURL },
                { where: { id: user.id }, returning: true }
            );
            expect(result).toEqual(updatedUser);
        });
    });

    describe('getAllUsers', () => {
        it('should return all users with pagination and search', async () => {
            const limit = 10;
            const page = 1;
            const query = 'test';
            const users = [{ id: 1, username: 'testuser' }];
            
            mockUserRepository.findAll.mockResolvedValue(users);
            
            const result = await service.getAllUsers(limit, page, query);
            
            expect(mockUserRepository.findAll).toHaveBeenCalledWith({
                where: {
                    username: { [Op.iLike]: `%${query}%` },
                },
                limit,
                offset: 0,
            });
            expect(result).toEqual(users);
        });
    });

    describe('getUserById', () => {
        it('should return a user by id', async () => {
            const userId = 1;
            const user = { id: userId, username: 'testuser' };
            
            mockUserRepository.findByPk.mockResolvedValue(user);
            
            const result = await service.getUserById(userId);
            
            expect(mockUserRepository.findByPk).toHaveBeenCalledWith(userId);
            expect(result).toEqual(user);
        });

        it('should return a user by id with password', async () => {
            const userId = 1;
            const user = { id: userId, username: 'testuser', password: 'hashedpassword' };
            
            mockUserRepository.findByPk.mockResolvedValue(user);
            
            const result = await service.getUserById(userId, true);
            
            expect(mockUserRepository.scope).toHaveBeenCalledWith('withPassword');
            expect(mockUserRepository.findByPk).toHaveBeenCalledWith(userId);
            expect(result).toEqual(user);
        });
    });

    describe('getUserByUsername', () => {
        it('should return a user by username', async () => {
            const username = 'testuser';
            const user = { id: 1, username };
            
            mockUserRepository.findOne.mockResolvedValue(user);
            
            const result = await service.getUserByUsername(username);
            
            expect(mockUserRepository.findOne).toHaveBeenCalledWith({ where: { username } });
            expect(result).toEqual(user);
        });

        it('should return a user by username with password', async () => {
            const username = 'testuser';
            const user = { id: 1, username, password: 'hashedpassword' };
            
            mockUserRepository.findOne.mockResolvedValue(user);
            
            const result = await service.getUserByUsername(username, true);
            
            expect(mockUserRepository.scope).toHaveBeenCalledWith('withPassword');
            expect(mockUserRepository.findOne).toHaveBeenCalledWith({ where: { username } });
            expect(result).toEqual(user);
        });
    });

    describe('blockArtist', () => {
        it('should block an artist', async () => {
            const userId = 1;
            const artistId = 2;
            const user = { 
                id: userId, 
                username: 'testuser',
                $add: jest.fn().mockResolvedValue(undefined)
            };
            const artist = { id: artistId, name: 'Test Artist' };
            
            mockUserRepository.findByPk.mockResolvedValue(user);
            mockArtistsService.getArtistById.mockResolvedValue(artist);
            
            await service.blockArtist(userId, artistId);
            
            expect(mockUserRepository.findByPk).toHaveBeenCalledWith(userId);
            expect(mockArtistsService.getArtistById).toHaveBeenCalledWith(artistId);
            expect(user.$add).toHaveBeenCalledWith('blockedArtists', artistId);
        });

        it('should throw an error if artist not found', async () => {
            const userId = 1;
            const artistId = 2;
            const user = { id: userId, username: 'testuser' };
            
            mockUserRepository.findByPk.mockResolvedValue(user);
            mockArtistsService.getArtistById.mockResolvedValue(null);
            
            await expect(service.blockArtist(userId, artistId))
                .rejects
                .toThrow(NotFoundException);
        });

        it('should throw an error if user not found', async () => {
            const userId = 1;
            const artistId = 2;
            
            mockUserRepository.findByPk.mockResolvedValue(null);
            
            await expect(service.blockArtist(userId, artistId))
                .rejects
                .toThrow(NotFoundException);
        });
    });

    describe('unblockArtist', () => {
        it('should unblock an artist', async () => {
            const userId = 1;
            const artistId = 2;
            
            mockUserBlockedArtistsRepository.destroy.mockResolvedValue(1);
            
            await service.unblockArtist(userId, artistId);
            
            expect(mockUserBlockedArtistsRepository.destroy).toHaveBeenCalledWith({
                where: { userId, artistId }
            });
        });

        it('should throw an error if artist not found in blocked list', async () => {
            const userId = 1;
            const artistId = 2;
            
            mockUserBlockedArtistsRepository.destroy.mockResolvedValue(0);
            
            await expect(service.unblockArtist(userId, artistId))
                .rejects
                .toThrow(NotFoundException);
        });
    });

    describe('favouriteAlbum', () => {
        it('should add album to favourites', async () => {
            const userId = 1;
            const albumId = 2;
            const user = { 
                id: userId, 
                username: 'testuser',
                $add: jest.fn().mockResolvedValue(undefined)
            };
            const album = { id: albumId, title: 'Test Album', isPrivate: false };
            
            mockUserRepository.findByPk.mockResolvedValue(user);
            mockAlbumsService.getAlbumById.mockResolvedValue(album);
            
            await service.favouriteAlbum(userId, albumId);
            
            expect(mockUserRepository.findByPk).toHaveBeenCalledWith(userId);
            expect(mockAlbumsService.getAlbumById).toHaveBeenCalledWith(albumId);
            expect(user.$add).toHaveBeenCalledWith('favouriteAlbums', albumId);
        });

        it('should throw an error if album not found', async () => {
            const userId = 1;
            const albumId = 2;
            const user = { id: userId, username: 'testuser' };
            
            mockUserRepository.findByPk.mockResolvedValue(user);
            mockAlbumsService.getAlbumById.mockResolvedValue(null);
            
            await expect(service.favouriteAlbum(userId, albumId))
                .rejects
                .toThrow(NotFoundException);
        });

        it('should throw an error if album is private', async () => {
            const userId = 1;
            const albumId = 2;
            const user = { id: userId, username: 'testuser' };
            const album = { id: albumId, title: 'Test Album', isPrivate: true };
            
            mockUserRepository.findByPk.mockResolvedValue(user);
            mockAlbumsService.getAlbumById.mockResolvedValue(album);
            
            await expect(service.favouriteAlbum(userId, albumId))
                .rejects
                .toThrow(NotFoundException);
        });
    });

    describe('unfavouriteAlbum', () => {
        it('should remove album from favourites', async () => {
            const userId = 1;
            const albumId = 2;
            
            mockUserFavouriteAlbumsRepository.destroy.mockResolvedValue(1);
            
            await service.unfavouriteAlbum(userId, albumId);
            
            expect(mockUserFavouriteAlbumsRepository.destroy).toHaveBeenCalledWith({
                where: { userId, albumId }
            });
        });

        it('should throw an error if album not found in favourites', async () => {
            const userId = 1;
            const albumId = 2;
            
            mockUserFavouriteAlbumsRepository.destroy.mockResolvedValue(0);
            
            await expect(service.unfavouriteAlbum(userId, albumId))
                .rejects
                .toThrow(NotFoundException);
        });
    });

    describe('favouriteTrack', () => {
        it('should add track to favourites', async () => {
            const userId = 1;
            const trackId = 2;
            const user = { 
                id: userId, 
                username: 'testuser',
                $add: jest.fn().mockResolvedValue(undefined)
            };
            const track = { id: trackId, title: 'Test Track' };
            
            mockUserRepository.findByPk.mockResolvedValue(user);
            mockTracksService.getTrackById.mockResolvedValue(track);
            
            await service.favouriteTrack(userId, trackId);
            
            expect(mockUserRepository.findByPk).toHaveBeenCalledWith(userId);
            expect(mockTracksService.getTrackById).toHaveBeenCalledWith(trackId);
            expect(user.$add).toHaveBeenCalledWith('favouriteTracks', trackId);
        });

        it('should throw an error if track not found', async () => {
            const userId = 1;
            const trackId = 2;
            const user = { id: userId, username: 'testuser' };
            
            mockUserRepository.findByPk.mockResolvedValue(user);
            mockTracksService.getTrackById.mockResolvedValue(null);
            
            await expect(service.favouriteTrack(userId, trackId))
                .rejects
                .toThrow(NotFoundException);
        });
    });

    describe('unfavouriteTrack', () => {
        it('should remove track from favourites', async () => {
            const userId = 1;
            const trackId = 2;
            
            mockUserFavouriteTracksRepository.destroy.mockResolvedValue(1);
            
            await service.unfavouriteTrack(userId, trackId);
            
            expect(mockUserFavouriteTracksRepository.destroy).toHaveBeenCalledWith({
                where: { userId, trackId }
            });
        });

        it('should throw an error if track not found in favourites', async () => {
            const userId = 1;
            const trackId = 2;
            
            mockUserFavouriteTracksRepository.destroy.mockResolvedValue(0);
            
            await expect(service.unfavouriteTrack(userId, trackId))
                .rejects
                .toThrow(NotFoundException);
        });
    });

    // Тесты для работы с плейлистами
    describe('favouritePlaylist', () => {
        it('should add playlist to favourites', async () => {
            const userId = 1;
            const playlistId = 2;
            const user = { 
                id: userId, 
                username: 'testuser',
                $add: jest.fn().mockResolvedValue(undefined)
            };
            const playlist = { id: playlistId, name: 'Test Playlist', isPrivate: false };
            
            mockUserRepository.findByPk.mockResolvedValue(user);
            mockPlaylistsService.getPlaylistById.mockResolvedValue(playlist);
            
            await service.favouritePlaylist(userId, playlistId);
            
            expect(user.$add).toHaveBeenCalledWith('favouritePlaylists', playlistId);
        });
    });

    describe('unfavouritePlaylist', () => {
        it('should remove playlist from favourites', async () => {
            const userId = 1;
            const playlistId = 2;
            
            mockUserFavouritePlaylistsRepository.destroy.mockResolvedValue(1);
            
            await service.unfavouritePlaylist(userId, playlistId);
            
            expect(mockUserFavouritePlaylistsRepository.destroy).toHaveBeenCalledWith({
                where: { userId, playlistId }
            });
        });
    });

    describe('getBlockedArtistsByUserId', () => {
        it('should return blocked artists for user', async () => {
            const userId = 1;
            const limit = 10;
            const page = 1;
            const blockedArtists = [{ id: 2, name: 'Test Artist' }];
            const user = { 
                id: userId, 
                username: 'testuser',
                blockedArtists
            };
            
            mockUserRepository.findByPk.mockResolvedValue(user);
            
            const result = await service.getBlockedArtistsByUserId(userId, limit, page);
            
            expect(mockUserRepository.findByPk).toHaveBeenCalledWith(userId, expect.any(Object));
            expect(result).toEqual(blockedArtists);
        });

        it('should return empty array if user has no blocked artists', async () => {
            const userId = 1;
            const limit = 10;
            const page = 1;
            const user = { 
                id: userId, 
                username: 'testuser',
                blockedArtists: null
            };
            
            mockUserRepository.findByPk.mockResolvedValue(user);
            
            const result = await service.getBlockedArtistsByUserId(userId, limit, page);
            
            expect(result).toEqual([]);
        });
    });

    describe('getFavouriteAlbumsByUserId', () => {
        it('should return favourite albums for user', async () => {
            const authUserId = 1;
            const userId = 1;
            const limit = 10;
            const page = 1;
            const favouriteAlbums = [
                { 
                    id: 2, 
                    title: 'Test Album',
                    favouriteOfUsers: [{ id: authUserId }],
                }
            ];
            const user = { 
                id: userId, 
                username: 'testuser',
                favouriteAlbums
            };
            
            mockUserRepository.findByPk.mockResolvedValue(user);
            
            const result = await service.getFavouriteAlbumsByUserId(authUserId, userId, limit, page);
            
            expect(mockUserRepository.findByPk).toHaveBeenCalledWith(userId, expect.any(Object));
        });
    });

    describe('getFavouriteTracksByUserId', () => {
        it('should return favourite tracks for user', async () => {
            const authUserId = 1;
            const userId = 1;
            const limit = 10;
            const page = 1;
            const favouriteTracks = [
                { 
                    id: 2, 
                    title: 'Test Track',
                    favouriteOfUsers: [{ id: authUserId }],
                }
            ];
            const user = { 
                id: userId, 
                username: 'testuser',
                favouriteTracks
            };
            
            mockUserRepository.findByPk.mockResolvedValue(user);
            
            const result = await service.getFavouriteTracksByUserId(authUserId, userId, limit, page);
            
            expect(mockUserRepository.findByPk).toHaveBeenCalledWith(userId, expect.any(Object));
        });
    });

    describe('getPlaylistsByUserId', () => {
        it('should return playlists created by user', async () => {
            const authUserId = 1;
            const userId = 1;
            const limit = 10;
            const page = 1;
            const playlists = [
                { 
                    id: 2, 
                    name: 'Test Playlist',
                    favouriteOfUsers: [{ id: authUserId }],
                    map: jest.fn().mockReturnValue([{ id: 2, name: 'Test Playlist', favouriteOfUsers: [2] }])
                }
            ];
            const user = { 
                id: userId, 
                username: 'testuser',
                playlists
            };
            
            mockUserRepository.findByPk.mockResolvedValue(user);
            
            const result = await service.getPlaylistsByUserId(authUserId, userId, limit, page);
            
            expect(mockUserRepository.findByPk).toHaveBeenCalledWith(userId, expect.any(Object));
        });
    });
});