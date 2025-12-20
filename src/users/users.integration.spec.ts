import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { SequelizeModule } from '@nestjs/sequelize';
import { getModelToken } from '@nestjs/sequelize';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from './users.module';
import { ArtistsModule } from '../artists/artists.module';
import { AlbumsModule } from '../albums/albums.module';
import { TracksModule } from '../tracks/tracks.module';
import { PlaylistsModule } from '../playlists/playlists.module';
import { FilesModule } from '../files/files.module';
import { User } from './users.model';
import { Artist } from '../artists/artists.model';
import { UserBlockedArtists } from './user-blocked-artists.model';
import { Album } from '../albums/albums.model';
import { AlbumArtists } from '../albums/album-artists.model';
import { UserFavouriteAlbums } from './user-favourite-albums.model';
import { Track } from '../tracks/tracks.model';
import { TrackArtists } from '../tracks/track-artists.model';
import { UserFavouriteTracks } from './user-favourite-tracks.model';
import { Playlist } from '../playlists/playlist.model';
import { UserFavouritePlaylists } from './user-favourite-playlists.model';
import { PlaylistTracks } from '../playlists/playlist-tracks.model';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

describe('Users Integration', () => {
    let app: INestApplication;
    let userRepo: typeof User;
    let artistRepo: typeof Artist;

    beforeAll(async () => {
        const moduleRef: TestingModule = await Test.createTestingModule({
            imports: [
                SequelizeModule.forRoot({
                    dialect: 'sqlite',
                    storage: ':memory:',
                    autoLoadModels: true,
                    synchronize: true,
                    logging: false,
                    models: [
                        User,
                        Artist,
                        UserBlockedArtists,
                        Album,
                        AlbumArtists,
                        UserFavouriteAlbums,
                        Track,
                        TrackArtists,
                        UserFavouriteTracks,
                        Playlist,
                        UserFavouritePlaylists,
                        PlaylistTracks,
                    ],
                }),
                AuthModule,
                UsersModule,
                ArtistsModule,
                AlbumsModule,
                TracksModule,
                PlaylistsModule,
                FilesModule
            ],
        }).compile();

        app = moduleRef.createNestApplication();

        app.useGlobalPipes(
            new ValidationPipe({
                exceptionFactory: (errors) => {
                    const result = errors
                        .map((error) => error.constraints[Object.keys(error.constraints)[0]])
                        .join('. ');
                    return new Error(result);
                },
                stopAtFirstError: true,
            }),
        );
        await app.init();

        userRepo = app.get(getModelToken(User));
        artistRepo = app.get(getModelToken(Artist));
    });

    afterAll(async () => {
        await app.close();
    });

    const createUserAndLogin = async (userData: CreateUserDto) => {
        await request(app.getHttpServer())
            .post('/auth/registration')
            .send(userData)
            .expect(201);

        const loginRes = await request(app.getHttpServer())
            .post('/auth/login')
            .send({ username: userData.username, password: userData.password })
            .expect(201);
        
        return { token: loginRes.body.token, user: loginRes.body.user };
    };

    const createArtist = async (artistData: any) => {
        const res = await request(app.getHttpServer())
             .post('/auth/artists/registration')
             .send(artistData)
             .expect(201);
        return res.body.artist;
    }

    describe('Users Module Tests', () => {
        const user1Payload: CreateUserDto = {
            username: 'testuser1',
            password: 'password123',
            firstname: 'Test',
            lastname: 'User1',
        };

        const user2Payload: CreateUserDto = {
            username: 'testuser2',
            password: 'password123',
            firstname: 'Test',
            lastname: 'User2',
        };

        let token1: string;
        let userId1: number;
        let token2: string;
        let userId2: number;

        beforeEach(async () => {
            await userRepo.destroy({ where: {}, truncate: true, cascade: true });
            await artistRepo.destroy({ where: {}, truncate: true, cascade: true });

            const u1 = await createUserAndLogin(user1Payload);
            token1 = u1.token;
            userId1 = u1.user.id;

            const u2 = await createUserAndLogin(user2Payload);
            token2 = u2.token;
            userId2 = u2.user.id;
        });

        it('1. GET /users/get-one-by-id/:id -> should return user profile', async () => {
            const res = await request(app.getHttpServer())
                .get(`/users/get-one-by-id/${userId1}`)
                .expect(200);

            expect(res.body).toMatchObject({
                id: userId1,
                username: user1Payload.username,
                firstname: user1Payload.firstname,
            });
            expect(res.body.password).toBeUndefined();
        });

        it('2. GET /users/get-one-by-username/:username -> should return user profile', async () => {
            const res = await request(app.getHttpServer())
                .get(`/users/get-one-by-username/${user1Payload.username}`)
                .expect(200);

            expect(res.body).toMatchObject({
                id: userId1,
                username: user1Payload.username,
            });
        });

        it('3. PATCH /users -> should update user profile', async () => {
            const updateDto: UpdateUserDto = {
                firstname: 'UpdatedName',
                lastname: 'UpdatedLast',
            };

            const res = await request(app.getHttpServer())
                .patch('/users')
                .set('Authorization', `Bearer ${token1}`)
                .send(updateDto)
                .expect(200);

            expect(res.body).toMatchObject({
                id: userId1,
                firstname: 'UpdatedName',
                lastname: 'UpdatedLast',
            });

            // Verify in DB
            const user = await userRepo.findByPk(userId1);
            expect(user.firstname).toBe('UpdatedName');
            expect(user.lastname).toBe('UpdatedLast');
        });

        it('4. PATCH /users -> should fail if updating to existing username', async () => {
            const updateDto: UpdateUserDto = {
                username: user2Payload.username, // existing username
            };

            const res = await request(app.getHttpServer())
                .patch('/users')
                .set('Authorization', `Bearer ${token1}`)
                .send(updateDto)
                .expect(400); // Expect Bad Request
            
            expect(res.body.message).toBe('User with this username already exists');
        });

        it('5. POST /users/block-artists/:artistId -> should block artist', async () => {
             const artist = await createArtist({
                 username: 'artistBlock',
                 password: 'pass',
                 name: 'Blocked Artist'
             });

             await request(app.getHttpServer())
                 .post(`/users/block-artists/${artist.id}`)
                 .set('Authorization', `Bearer ${token1}`)
                 .expect(201);

             const blockedRes = await request(app.getHttpServer())
                 .get('/users/block-artists')
                 .set('Authorization', `Bearer ${token1}`)
                 .expect(200);
             
             expect(blockedRes.body).toHaveLength(1);
             expect(blockedRes.body[0].id).toBe(artist.id);
        });
        
        it('6. DELETE /users/block-artists/:artistId -> should unblock artist', async () => {
            const artist = await createArtist({
                username: 'artistUnblock',
                password: 'pass',
                name: 'Unblocked Artist'
            });

            await request(app.getHttpServer())
                .post(`/users/block-artists/${artist.id}`)
                .set('Authorization', `Bearer ${token1}`)
                .expect(201);

            await request(app.getHttpServer())
                .delete(`/users/block-artists/${artist.id}`)
                .set('Authorization', `Bearer ${token1}`)
                .expect(200);

            const blockedRes = await request(app.getHttpServer())
                .get('/users/block-artists')
                .set('Authorization', `Bearer ${token1}`)
                .expect(200);
            
            expect(blockedRes.body).toHaveLength(0);
       });
       
       it('7. GET /users/get-one-by-id/:id -> should return 200 with null/empty for non-existent user', async () => {
           const res = await request(app.getHttpServer())
               .get('/users/get-one-by-id/99999')
               .expect(200);
           
           expect(res.body).toEqual({});
       });

    });
});
