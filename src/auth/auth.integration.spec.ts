import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { SequelizeModule } from '@nestjs/sequelize';
import { JwtService } from '@nestjs/jwt';
import { getModelToken } from '@nestjs/sequelize';
import { AuthModule } from './auth.module';
import { UsersModule } from '../users/users.module';
import { ArtistsModule } from '../artists/artists.module';
import { User } from '../users/users.model';
import { Artist } from '../artists/artists.model';
import { UserBlockedArtists } from '../users/user-blocked-artists.model';
import { Album } from '../albums/albums.model';
import { AlbumArtists } from '../albums/album-artists.model';
import { UserFavouriteAlbums } from '../users/user-favourite-albums.model';
import { Track } from '../tracks/tracks.model';
import { TrackArtists } from '../tracks/track-artists.model';
import { UserFavouriteTracks } from '../users/user-favourite-tracks.model';
import { Playlist } from '../playlists/playlist.model';
import { UserFavouritePlaylists } from '../users/user-favourite-playlists.model';
import { PlaylistTracks } from '../playlists/playlist-tracks.model';

describe('Auth Integration', () => {
    let app: INestApplication;
    let jwtService: JwtService;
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

        jwtService = app.get(JwtService);
        userRepo = app.get(getModelToken(User));
        artistRepo = app.get(getModelToken(Artist));
    });

    afterAll(async () => {
        await app.close();
    });

    describe('User auth flow', () => {
        const userPayload = {
            username: 'userone',
            password: 'pass1234',
            firstname: 'John',
            lastname: 'Doe',
        };

        it('POST /auth/registration -> creates user and returns token', async () => {
            const res = await request(app.getHttpServer())
                .post('/auth/registration')
                .send(userPayload)
                .expect(201);

            expect(res.body).toHaveProperty('token');
            expect(res.body).toHaveProperty('user');
            expect(res.body.user).toMatchObject({
                id: expect.any(Number),
                username: userPayload.username,
                firstname: userPayload.firstname,
                lastname: userPayload.lastname,
            });

            const created = await (userRepo as any).scope('withPassword').findOne({
                where: { username: userPayload.username },
            });
            expect(created).toBeTruthy();
            expect(created.password).not.toEqual(userPayload.password);
        });

        it('POST /auth/registration -> returns 400 when username already exists', async () => {
            const res = await request(app.getHttpServer())
                .post('/auth/registration')
                .send(userPayload)
                .expect(400);

            expect(res.body.message ?? res.body.error).toBeDefined();
        });

        it('POST /auth/login -> returns token and user with valid credentials', async () => {
            const res = await request(app.getHttpServer())
                .post('/auth/login')
                .send({ username: userPayload.username, password: userPayload.password })
                .expect(201);

            expect(res.body).toHaveProperty('token');
            expect(res.body).toHaveProperty('user');
            const payload = jwtService.verify(res.body.token);
            expect(payload).toMatchObject({
                username: userPayload.username,
                who: 'user',
                id: expect.any(Number),
            });
        });

        it('POST /auth/login -> returns 401 on wrong password', async () => {
            const res = await request(app.getHttpServer())
                .post('/auth/login')
                .send({ username: userPayload.username, password: 'wrong-pass' })
                .expect(401);
            expect(res.body.message).toBeDefined();
        });
    });

    describe('Artist auth flow', () => {
        const artistPayload = {
            username: 'artistone',
            password: 'pass5678',
            name: 'The Artist',
        };

        it('POST /auth/artists/registration -> creates artist and returns token', async () => {
            const res = await request(app.getHttpServer())
                .post('/auth/artists/registration')
                .send(artistPayload)
                .expect(201);

            expect(res.body).toHaveProperty('token');
            expect(res.body).toHaveProperty('artist');
            expect(res.body.artist).toMatchObject({
                id: expect.any(Number),
                username: artistPayload.username,
                name: artistPayload.name,
            });

            const created = await (artistRepo as any).scope('withPassword').findOne({
                where: { username: artistPayload.username },
            });
            expect(created).toBeTruthy();
            expect(created.password).not.toEqual(artistPayload.password);
        });

        it('POST /auth/artists/registration -> returns 400 when artist exists', async () => {
            await request(app.getHttpServer())
                .post('/auth/artists/registration')
                .send(artistPayload)
                .expect(400);
        });

        it('POST /auth/artists/login -> returns 401 on wrong password', async () => {
            await request(app.getHttpServer())
                .post('/auth/artists/login')
                .send({ username: artistPayload.username, password: 'bad-pass' })
                .expect(401);
        });
    });
});