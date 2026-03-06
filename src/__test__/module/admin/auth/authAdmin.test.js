import app from "~/index";
import request from 'supertest';
import path from "path";
import { LocalStorage } from "node-localstorage";

const fs = require('fs'),
    container = require('~/dependency'),
    commonHelpers = container.resolve("commonHelpers"),
    BaseModel = container.resolve("BaseModel"),
    tableConstants = container.resolve("tableConstants"),
    commonConstants = container.resolve("commonConstants");

var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
    apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
    loginData = JSON.parse(localStorage.getItem('adminData')).loginData,
    resetPasswordData = JSON.parse(localStorage.getItem('adminData')).resetPasswordData,
    passcode = "";

describe('Admin auth test cases', () => {

    // Test cases for admin login api 

    test('test endpoint /admin/login when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/login').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/login when wrong api key is given', async () => {
        let testApiHeaders = { ...apiHeader };
        testApiHeaders['api-key'] = "wrongApiKey"
        const response = await request(app).post('/admin/login').set(testApiHeaders).send();
        expect(response.body.code).toBe(102);
    });

    test('test endpoint /admin/login when any keys are missing in from body', async () => {
        const response = await request(app).post('/admin/login').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });
    

    test('test endpoint /admin/login when entered invalid email format', async () => {
        let data = { ...loginData };
        data.email = "wrongEmailFormat";

        const response = await request(app).post('/admin/login').set(apiHeader).send(data);
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/login when entered email not exists', async () => {
        let data = { ...loginData };
        data.email = "nonExistingEmail@mailinator.com";

        const response = await request(app).post('/admin/login').set(apiHeader).send(data);
        expect(response.body.code).toBe(107);
    });

    test('test endpoint /admin/login when entered invalid login credentials', async () => {
        let data = { ...loginData };
        data.password = "WrongPassword@123";

        const response = await request(app).post('/admin/login').set(apiHeader).send(data);
        expect(response.body.code).toBe(111);
    });

    test('test endpoint /admin/login when login successfully', async () => {
        let data = { ...loginData };

        const response = await request(app).post('/admin/login').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
    });

    // Test cases for admin forgot password 

    test('test endpoint /admin/forgotPassword when any header missing or entered wrong', async () => {
        const response = await request(app).post('/admin/forgotPassword').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/forgotPassword when wrong api key is given', async () => {
        let testApiHeaders = { ...apiHeader };
        testApiHeaders['api-key'] = "wrongApiKey"
        const response = await request(app).post('/admin/forgotPassword').set(testApiHeaders).send();
        expect(response.body.code).toBe(102);
    });

    test('test endpoint /admin/forgotPassword when any keys are missing in from body ', async () => {
        const response = await request(app).post('/admin/forgotPassword').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/forgotPassword when entered invalid email format', async () => {
        let data = { ...resetPasswordData };
        data.email = "wrongEmailFormat";

        const response = await request(app).post('/admin/forgotPassword').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/forgotPassword when entered email not exists', async () => {
        let data = { ...resetPasswordData };
        data.email = "nonExistingEmail@mailinator.com";

        const response = await request(app).post('/admin/forgotPassword').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(107);
    });

    test('test endpoint /admin/forgotPassword when email code send successfully', async () => {
        let data = { ...resetPasswordData };

        const response = await request(app).post('/admin/forgotPassword').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);

    }, 8000);

    // Test cases for admin reset password 

    test('test endpoint /admin/resetPassword when any header missing or entered wrong', async () => {
        const response = await request(app).put('/admin/resetPassword').set({});
        expect(response.body.code).toBe(100);
    });

    test('test endpoint /admin/forgotPassword when wrong api key is given', async () => {
        let testApiHeaders = { ...apiHeader };
        testApiHeaders['api-key'] = "wrongApiKey"
        const response = await request(app).post('/admin/forgotPassword').set(testApiHeaders).send();
        expect(response.body.code).toBe(102);
    });

    test('test endpoint /admin/resetPassword when any keys are missing in from body ', async () => {
        const response = await request(app).put('/admin/resetPassword').set(apiHeader).send();
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/resetPassword when entered invalid email format', async () => {
        let data = { ...resetPasswordData };
        data.email = "wrongEmailFormat";

        const response = await request(app).put('/admin/resetPassword').set(apiHeader).send(data),
            resBody = response.body;
        expect(response.body.code).toBe(105);
    });

    test('test endpoint /admin/resetPassword when entered code does not match', async () => {
        let data = { ...resetPasswordData };
        
        data.code = "0000";
        console.log("data", data);
        const response = await request(app).put('/admin/resetPassword').set(apiHeader).send(data);
        console.log("response??>>", response.body);
        
        expect(response.body.code).toBe(124);
    });

    test('test endpoint /admin/resetPassword when password reset successfully', async () => {
        passcode = await BaseModel.fetchObjWithSingleRecord({ email: "mindiii@mailinator.com" }, ['passCode'], tableConstants.TB_ADMIN);
        let data = { ...resetPasswordData };
        data.code = passcode.passCode;
        
        const response = await request(app).put('/admin/resetPassword').set(apiHeader).send(data);
        expect(response.body.code).toBe(200);
    })
    
    test('test endpoint /admin/resetPassword when passCode is already used', async () => {

        let data = { ...resetPasswordData };
        data.code = passcode.passCode;
        
        const response = await request(app).put('/admin/resetPassword').set(apiHeader).send(data);
        
        expect(response.body.code).toBe(125);
    })

});