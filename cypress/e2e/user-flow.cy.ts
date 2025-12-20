describe('User Flow E2E', () => {
    const user = {
        username: `cy_user_${Math.floor(Math.random() * 10000)}`,
        password: 'password123',
        firstname: 'Cypress',
        lastname: 'Test',
    };

    let authToken: string;
    let userId: number;

    it('1. Should register a new user', () => {
        cy.request({
            method: 'POST',
            url: '/auth/registration',
            body: user,
            failOnStatusCode: false
        }).then((response) => {
            cy.log('Registration Response:', JSON.stringify(response.body));
            expect(response.status, JSON.stringify(response.body)).to.eq(201);
            expect(response.body).to.have.property('token');
            expect(response.body.user.username).to.eq(user.username);
            authToken = response.body.token;
            userId = response.body.user.id;
        });
    });

    it('2. Should login with created user', () => {
        cy.request('POST', '/auth/login', {
            username: user.username,
            password: user.password
        }).then((response) => {
            expect(response.status).to.eq(201);
            expect(response.body).to.have.property('token');
            authToken = response.body.token;
        });
    });

    it('3. Should get user profile using token', () => {
        cy.request({
            method: 'GET',
            url: '/users/get-one-by-token',
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.body.id).to.eq(userId);
            expect(response.body.username).to.eq(user.username);
        });
    });

    it('4. Should create a playlist', () => {
        const playlistName = 'My Cypress Playlist';
        cy.request({
            method: 'POST',
            url: '/playlists',
            headers: {
                Authorization: `Bearer ${authToken}`
            },
            body: {
                name: playlistName
            }
        }).then((response) => {
            expect(response.status).to.eq(201);
            expect(response.body.name).to.eq(playlistName);
            expect(response.body.userId).to.eq(userId);
        });
    });

    it('5. Should list user playlists', () => {
        cy.request({
            method: 'GET',
            url: `/users/playlists/${userId}`,
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        }).then((response) => {
            expect(response.status).to.eq(200);
            expect(response.body).to.be.an('array');
            const playlist = response.body.find((p: any) => p.name === 'My Cypress Playlist');
            expect(playlist).to.exist;
        });
    });
});
