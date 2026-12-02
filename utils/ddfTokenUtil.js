import axios from 'axios';
// const axios = require("axios");
export const generateToken = async function (req) {
    try {

        // If not using Destination Service (less secure for production):
        // const axios = require('axios');
        const tokenResponse = await axios.post('https://identity.crea.ca/connect/token',
            'grant_type=client_credentials&client_id=KsvOKQWxhhm2cjRvC8u8grbT&client_secret=nEKKbvKRGhqvJHggp1ZXWNiD&scope=DDFApi_Read',
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }
        );
        const accessToken = tokenResponse.data.access_token;

        //     const data = await response.json();
        // // Calculate expiration timestamp
        // const expiresAt = new Date();
        // expiresAt.setSeconds(expiresAt.getSeconds() + data.expires_in);

        // return {
        //     accessToken: data.access_token,
        //     refreshToken: data.refresh_token, // Use the new refresh token (if provided)
        //     expiresAt: expiresAt
        // };
        // Store or use the access token as needed
        return accessToken;

    } catch (error) {
        console.error('Error generating token:', error);
        req.error(500, 'Failed to generate token');
    }

}
