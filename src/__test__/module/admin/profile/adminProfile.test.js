import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    loginData = JSON.parse(localStorage.getItem('adminData')).loginData;

describe('Admin profile test cases', () => {

    // Test cases for admin fetch profile api 

    test('test endpoint /admin/fetchProfile when access token missing', async () => {
        const response = await request(app).get('/admin/fetchProfile').set(apiHeader);
        
        expect(response.body.code).toBe(103);
    });

    /*Admin loginfor to set access token*/
    test('test endpoint /admin/login when login successfully', async () => {
        let data = { ...loginData };

        const response = await request(app).post('/admin/login').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);

        apiHeader['access-token'] = response.body.data.token;
        localStorage.setItem('apiHeader', JSON.stringify(apiHeader));

    });

    test('test endpoint /admin/fetchProfile when wrong access token is given', async () => {
        var modifiedHeaders = { ...apiHeader };
        modifiedHeaders['access-token'] = apiHeader['access-token'] + 'aaaa';

        const response = await request(app).get('/admin/fetchProfile').set(modifiedHeaders);
        
        expect(response.body.code).toBe(104);
    });

    test('test endpoint /admin/fetchProfile when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/fetchProfile').set({});

        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/fetchProfile when wrong api key is given', async () => {
        let testApiHeaders = { ...apiHeader };
        testApiHeaders['api-key'] = "wrongApiKey"
        const response = await request(app).get('/admin/fetchProfile').set(testApiHeaders);
        expect(response.body.code).toBe(102);
    });

    test('test endpoint /admin/fetchProfile when login successfully', async () => {

        const response = await request(app).get('/admin/fetchProfile').set(apiHeader);
        expect(response.body.code).toBe(200);
    });

    // Test cases for admin forgot password 

    test('test endpoint /admin/logout when access token missing', async () => {
        var modifiedHeaders = { ...apiHeader };
        delete modifiedHeaders['access-token'];
        
        const response = await request(app).get('/admin/logout').set(modifiedHeaders);
        
        expect(response.body.code).toBe(103);
    });

    test('test endpoint /admin/logout when wrong access token is given', async () => {
        var modifiedHeaders = { ...apiHeader };
        modifiedHeaders['access-token'] = apiHeader['access-token'] + 'aaaa';

        const response = await request(app).get('/admin/logout').set(modifiedHeaders);
        
        expect(response.body.code).toBe(104);
    });

    test('test endpoint /admin/logout when any header missing or entered wrong', async () => {
        const response = await request(app).get('/admin/logout').set({});

        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/logout when wrong api key is given', async () => {
        let testApiHeaders = { ...apiHeader };
        testApiHeaders['api-key'] = "wrongApiKey"
        const response = await request(app).get('/admin/logout').set(testApiHeaders);
        expect(response.body.code).toBe(102);
    });

    test('test endpoint /admin/logout when login successfully', async () => {

        const response = await request(app).get('/admin/logout').set(apiHeader);
        expect(response.body.code).toBe(200);
    });
});