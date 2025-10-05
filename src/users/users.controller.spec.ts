import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

describe('UsersController', () => {
    let controller: UsersController;
    let usersService: UsersService;

    const mockUsersService = {
        getAllUsers: jest.fn(),
        getUserById: jest.fn(),
        getUserByUsername: jest.fn(),
        updateUser: jest.fn(),
        blockArtist: jest.fn(),
        unblockArtist: jest.fn(),
        getBlockedArtistsByUserId: jest.fn(),
        favouriteAlbum: jest.fn(),
        unfavouriteAlbum: jest.fn(),
        getFavouriteAlbumsByUserId: jest.fn(),
        favouriteTrack: jest.fn(),
        unfavouriteTrack: jest.fn(),
        getFavouriteTracksByUserId: jest.fn(),
        getPlaylistsByUserId: jest.fn(),
        favouritePlaylist: jest.fn(),
        unfavouritePlaylist: jest.fn(),
        getFavouritePlaylistsByUserId: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [UsersController],
            providers: [
                {
                    provide: UsersService,
                    useValue: mockUsersService,
                },
            ],
        })
            .overrideGuard(JwtAuthGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get<UsersController>(UsersController);
        usersService = module.get<UsersService>(UsersService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('getAll', () => {
        it('should call usersService.getAllUsers with correct parameters', async () => {
            const query = 'test';
            const limit = 10;
            const page = 1;
            const expectedResult = { users: [], total: 0 };
            
            mockUsersService.getAllUsers.mockResolvedValue(expectedResult);
            
            const result = await controller.getAll(query, limit, page);
            
            expect(mockUsersService.getAllUsers).toHaveBeenCalledWith(limit, page, query);
            expect(result).toEqual(expectedResult);
        });
    });

    describe('getUserById', () => {
        it('should call usersService.getUserById with correct id', async () => {
            const userId = 1;
            const expectedUser = { id: userId, username: 'testuser' };
            
            mockUsersService.getUserById.mockResolvedValue(expectedUser);
            
            const result = await controller.getUserById(userId);
            
            expect(mockUsersService.getUserById).toHaveBeenCalledWith(userId);
            expect(result).toEqual(expectedUser);
        });
    });

    describe('getUserByUsername', () => {
        it('should call usersService.getUserByUsername with correct username', async () => {
            const username = 'testuser';
            const expectedUser = { id: 1, username };
            
            mockUsersService.getUserByUsername.mockResolvedValue(expectedUser);
            
            const result = await controller.getUserByUsername(username);
            
            expect(mockUsersService.getUserByUsername).toHaveBeenCalledWith(username);
            expect(result).toEqual(expectedUser);
        });
    });

    describe('getUserByToken', () => {
        it('should call usersService.getUserById with id from request', async () => {
            const req = { user: { id: '1' } };
            const expectedUser = { id: 1, username: 'testuser' };
            
            mockUsersService.getUserById.mockResolvedValue(expectedUser);
            
            const result = await controller.getUserByToken(req);
            
            expect(mockUsersService.getUserById).toHaveBeenCalledWith(1);
            expect(result).toEqual(expectedUser);
        });
    });

    describe('update', () => {
        it('should call usersService.updateUser with correct parameters', async () => {
            const req = { user: { id: 1 } };
            const updateDto: UpdateUserDto = { username: 'newusername' };
            const image = { filename: 'test.jpg' };
            const expectedResult = { id: 1, username: 'newusername' };
            
            mockUsersService.updateUser.mockResolvedValue(expectedResult);
            
            const result = await controller.update(req, updateDto, image);
            
            expect(mockUsersService.updateUser).toHaveBeenCalledWith(req.user, updateDto, image);
            expect(result).toEqual(expectedResult);
        });
    });

    describe('blockArtist', () => {
        it('should call usersService.blockArtist with correct parameters', async () => {
            const req = { user: { id: 1 } };
            const artistId = '2';
            const expectedResult = { success: true };
            
            mockUsersService.blockArtist.mockResolvedValue(expectedResult);
            
            const result = await controller.blockArtist(req, artistId);
            
            expect(mockUsersService.blockArtist).toHaveBeenCalledWith(1, 2);
            expect(result).toEqual(expectedResult);
        });
    });

    describe('unblockArtist', () => {
        it('should call usersService.unblockArtist with correct parameters', async () => {
            const req = { user: { id: 1 } };
            const artistId = '2';
            const expectedResult = { success: true };
            
            mockUsersService.unblockArtist.mockResolvedValue(expectedResult);
            
            const result = await controller.unblockArtist(req, artistId);
            
            expect(mockUsersService.unblockArtist).toHaveBeenCalledWith(1, 2);
            expect(result).toEqual(expectedResult);
        });
    });

    describe('getBlockedArtist', () => {
        it('should call usersService.getBlockedArtistsByUserId with correct parameters', async () => {
            const req = { user: { id: 1 } };
            const limit = 10;
            const page = 1;
            const expectedResult = { artists: [], total: 0 };
            
            mockUsersService.getBlockedArtistsByUserId.mockResolvedValue(expectedResult);
            
            const result = await controller.getBlockedArtist(req, limit, page);
            
            expect(mockUsersService.getBlockedArtistsByUserId).toHaveBeenCalledWith(1, limit, page);
            expect(result).toEqual(expectedResult);
        });
    });

    describe('favouriteAlbum', () => {
        it('should call usersService.favouriteAlbum with correct parameters', async () => {
            const req = { user: { id: 1 } };
            const albumId = '2';
            const expectedResult = { success: true };
            
            mockUsersService.favouriteAlbum.mockResolvedValue(expectedResult);
            
            const result = await controller.favouriteAlbum(req, albumId);
            
            expect(mockUsersService.favouriteAlbum).toHaveBeenCalledWith(1, 2);
            expect(result).toEqual(expectedResult);
        });
    });

    describe('unfavouriteAlbum', () => {
        it('should call usersService.unfavouriteAlbum with correct parameters', async () => {
            const req = { user: { id: 1 } };
            const albumId = '2';
            const expectedResult = { success: true };
            
            mockUsersService.unfavouriteAlbum.mockResolvedValue(expectedResult);
            
            const result = await controller.unfavouriteAlbum(req, albumId);
            
            expect(mockUsersService.unfavouriteAlbum).toHaveBeenCalledWith(1, 2);
            expect(result).toEqual(expectedResult);
        });
    });

    describe('getFavouriteAlbums', () => {
        it('should call usersService.getFavouriteAlbumsByUserId with correct parameters', async () => {
            const req = { user: { id: 1 } };
            const userId = 2;
            const limit = 10;
            const page = 1;
            const expectedResult = { albums: [], total: 0 };
            
            mockUsersService.getFavouriteAlbumsByUserId.mockResolvedValue(expectedResult);
            
            const result = await controller.getFavouriteAlbums(req, userId, limit, page);
            
            expect(mockUsersService.getFavouriteAlbumsByUserId).toHaveBeenCalledWith(1, userId, limit, page);
            expect(result).toEqual(expectedResult);
        });
    });

    describe('favouriteTrack', () => {
        it('should call usersService.favouriteTrack with correct parameters', async () => {
            const req = { user: { id: 1 } };
            const trackId = 2;
            const expectedResult = { success: true };
            
            mockUsersService.favouriteTrack.mockResolvedValue(expectedResult);
            
            const result = await controller.favouriteTrack(req, trackId);
            
            expect(mockUsersService.favouriteTrack).toHaveBeenCalledWith(1, trackId);
            expect(result).toEqual(expectedResult);
        });
    });

    describe('unfavouriteTrack', () => {
        it('should call usersService.unfavouriteTrack with correct parameters', async () => {
            const req = { user: { id: 1 } };
            const trackId = 2;
            const expectedResult = { success: true };
            
            mockUsersService.unfavouriteTrack.mockResolvedValue(expectedResult);
            
            const result = await controller.unfavouriteTrack(req, trackId);
            
            expect(mockUsersService.unfavouriteTrack).toHaveBeenCalledWith(1, trackId);
            expect(result).toEqual(expectedResult);
        });
    });

    describe('getFavouriteTracks', () => {
        it('should call usersService.getFavouriteTracksByUserId with correct parameters', async () => {
            const req = { user: { id: 1 } };
            const userId = 2;
            const limit = 10;
            const page = 1;
            const expectedResult = { tracks: [], total: 0 };
            
            mockUsersService.getFavouriteTracksByUserId.mockResolvedValue(expectedResult);
            
            const result = await controller.getFavouriteTracks(req, userId, limit, page);
            
            expect(mockUsersService.getFavouriteTracksByUserId).toHaveBeenCalledWith(1, userId, limit, page);
            expect(result).toEqual(expectedResult);
        });
    });

    describe('getCreatedPlaylists', () => {
        it('should call usersService.getPlaylistsByUserId with correct parameters', async () => {
            const req = { user: { id: 1 } };
            const userId = 2;
            const limit = 10;
            const page = 1;
            const expectedResult = { playlists: [], total: 0 };
            
            mockUsersService.getPlaylistsByUserId.mockResolvedValue(expectedResult);
            
            const result = await controller.getCreatedPlaylists(req, userId, limit, page);
            
            expect(mockUsersService.getPlaylistsByUserId).toHaveBeenCalledWith(1, userId, limit, page);
            expect(result).toEqual(expectedResult);
        });
    });

    describe('favouritePlaylist', () => {
        it('should call usersService.favouritePlaylist with correct parameters', async () => {
            const req = { user: { id: 1 } };
            const playlistId = 2;
            const expectedResult = { success: true };
            
            mockUsersService.favouritePlaylist.mockResolvedValue(expectedResult);
            
            const result = await controller.favouritePlaylist(req, playlistId);
            
            expect(mockUsersService.favouritePlaylist).toHaveBeenCalledWith(1, playlistId);
            expect(result).toEqual(expectedResult);
        });
    });

    describe('unfavouritePlaylist', () => {
        it('should call usersService.unfavouritePlaylist with correct parameters', async () => {
            const req = { user: { id: 1 } };
            const playlistId = 2;
            const expectedResult = { success: true };
            
            mockUsersService.unfavouritePlaylist.mockResolvedValue(expectedResult);
            
            const result = await controller.unfavouritePlaylist(req, playlistId);
            
            expect(mockUsersService.unfavouritePlaylist).toHaveBeenCalledWith(1, playlistId);
            expect(result).toEqual(expectedResult);
        });
    });

    describe('getFavouritePlaylists', () => {
        it('should call usersService.getFavouritePlaylistsByUserId with correct parameters', async () => {
            const req = { user: { id: 1 } };
            const userId = 2;
            const limit = 10;
            const page = 1;
            const expectedResult = { playlists: [], total: 0 };
            
            mockUsersService.getFavouritePlaylistsByUserId.mockResolvedValue(expectedResult);
            
            const result = await controller.getFavouritePlaylists(req, userId, limit, page);
            
            expect(mockUsersService.getFavouritePlaylistsByUserId).toHaveBeenCalledWith(1, userId, limit, page);
            expect(result).toEqual(expectedResult);
        });
    });
});
