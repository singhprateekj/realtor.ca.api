import * as ddf_token_service from "./ddfTokenUtil.js";
import crypto from 'crypto';

// module.exports = async function () {
//     this.on('getProperty', async (req) => {
//         try {
//             const ddf_service = await cds.connect.to('ddf_external_srv');
//             const token = await ddf_token_service.emit('generateToken'); // Call your token generation logic
//             const data = await ddf_service.send({
//                 method: 'GET',
//                 path: '/Property',
//                 headers: {
//                     'Authorization': `Bearer ${token}`
//                 },
//             });
//             // Store or use the access token as needed
//             return data;

//         } catch (error) {
//             console.error('Error reading Property Data', error);
//             req.error(500, 'Failed to read Property Data');
//         }
//     });
// }

export const processCRUDQ = async function (oParams) {
    try {
        const ddf_service = await cds.connect.to('ddf_external_srv');
        const token = await ddf_token_service.generateToken(); // Call your token generation logic
        const data = await ddf_service.send({
            method: oParams.method,
            path: oParams.path,
            params: oParams.query,
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        // Store or use the access token as needed
        return data;

    } catch (error) {
        console.error('Error reading Property Data', error);
        // req.error(500, 'Failed to read Property Data');
    }
};

export const getServiceParameters = async function (sMethod, sEntityName, iTop, iSkip) {
    // const pathWithParams = `${sEntityName}?$top=${}`;
    return {
        method: sMethod,
        path: sEntityName
        // path: pathWithParams
    };
}

export const getCountPath = function (sEntity) {
    return `${sEntity}?$count=true`;
}
export const getPagePath = function (sEntity, iTop, iSkip) {
    return `${sEntity}?$top=${iTop}&$skip=${iSkip}`;
}

export const deleteDuplicateRecords = function (arr, attributeName) {
    // Use a Map to store unique records based on the attributeName.
    // The key of the Map will be the attribute value,
    // and the value of the Map will be the full object.
    let uniqueRecordsMap = new Map();

    for (const record of arr) {
        record.ID = crypto.randomUUID();
        const attributeValue = record[attributeName];

        // If the attribute value is not already a key in the Map, add it.
        // Maps automatically handle the uniqueness of keys.
        if (!uniqueRecordsMap.has(attributeValue)) {
            uniqueRecordsMap.set(attributeValue, record);
        }
    }
    // Convert the Map values (the unique objects) back into an Array.
    arr = Array.from(uniqueRecordsMap.values());
}


export const assignEnumValue = function (incomingValue, enumValues) {

    let enumObj;
    try {
        //logic to change the value to be stored in DB by fetching the value from enumeration definition
            enumObj = enumValues[incomingValue];
            return enumObj.val;
    }
    catch (error) {
        throw error;
    }
}