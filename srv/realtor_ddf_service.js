import { getCountPath, getServiceParameters, processCRUDQ, getPagePath, assignEnumValue } from "../utils/serviceUtil.js";
import { SRV_IMPORTS } from "../types/constants.js";
import cds from '@sap/cds';
// import fs from 'fs';

class MyService extends cds.ApplicationService {

    async init() {

        let srv = this;

        //tis logic works on each of the entities for each of the attributes
        // if an attribute has an associated enumeration with it, then we store the code for the incoming text
        // this helps in reducing DB storage size

        //Loop on each of the entities
        Object.keys(srv.entities()).forEach((sEntity) => {
            //handle before the create is invoked
            srv.before('CREATE', sEntity, async (req) => {
                if (req.data) {
                    let requests = [];
                    if (!Array.isArray(req.data)) {
                        requests.push(req.data);
                    } else
                        requests = req.data;
                    if (requests?.length > 0) {
                        let aAttributes = srv.entities()[sEntity].elements;

                        //loop on each of the attributes
                        requests.forEach((obj) => {

                            Object.keys(aAttributes).filter((sAttribute) => {
                                return aAttributes[sAttribute].enum != undefined;
                            }).forEach((sAttribute) => {
                                try {
                                    if (obj[sAttribute])
                                        obj[sAttribute] = assignEnumValue(obj[sAttribute], aAttributes[sAttribute].enum);
                                }
                                catch (error) {
                                    console.error(`Attribute : ${sAttribute} & incoming value ${obj[sAttribute]} for entity ${sEntity} `);
                                }
                            });

                            Object.keys(aAttributes).filter((sAttribute) => {
                                return aAttributes[sAttribute]?.items?.enum != undefined;
                            }).forEach((sAttribute) => {
                                if (Array.isArray(obj[sAttribute]) && obj[sAttribute].length > 0) {
                                    obj[sAttribute].forEach((oItem) => {
                                        try {
                                            if (oItem)
                                                oItem = assignEnumValue(oItem, aAttributes[sAttribute]?.items?.enum);
                                        }
                                        catch (error) {
                                            console.error(`Attribute : ${sAttribute} & incoming value ${oItem} for entity ${sEntity} `);
                                        }
                                    });
                                }

                            });

                            Object.keys(aAttributes).filter((sAttribute) => {
                                return aAttributes[sAttribute].type === 'cds.Composition';
                            }).forEach(async (sAttribute) => {
                                if (Array.isArray(obj[sAttribute]) && obj[sAttribute].length > 0) {
                                    let uniqueRecords = [];
                                    // let duplicateRecords = [];
                                    let seen = new Set();
                                    let seenKeys = new Set();
                                    let keys = Object.keys(aAttributes[sAttribute]._target.keys);

                                    obj[sAttribute].forEach((oItem) => {
                                        try {
                                            let key = '';
                                            keys.forEach((id) => key = ` ${key} - ${oItem[id]} `);

                                            if (seen.has(key)) {
                                                // If the key has already been seen, it's a duplicate
                                                // Only push to duplicateRecords the first time it is identified as a duplicate
                                                if (!seenKeys.has(key)) {
                                                    // duplicateRecords.push();
                                                    seenKeys.add(key);
                                                }
                                            } else {
                                                // If the key is new, add it to the unique list and the Set
                                                seen.add(key);
                                                uniqueRecords.push(oItem);
                                            }

                                        }
                                        catch (error) {
                                            console.error(error);
                                        }
                                    });
                                    obj[sAttribute] = uniqueRecords;
                                    if (seenKeys.size > 0) {
                                        // await fs.appendFile(`./duplicate${sEntity}.txt`, seenKeys, 'utf8');

                                        // console.log('Text written to output.txt using writeFileSync.');
                                        console.error(seenKeys);
                                    }
                                }
                            });

                        });
                    }
                }
            });
        });




        // read the entity data from API endpoint of the same name
        // create keys for each of the entities in the form of an array 
        // handle the onREAD event of the cds compiler to read the data from the API instead of the DB        
        Object.keys(SRV_IMPORTS).forEach((sAction) => {
            srv.on(sAction, async (req) => {
                try {
                    let iSkip = req.data.skip, iPacket = req.data.packet, top = req.data.top;
                    let sPath = getCountPath(SRV_IMPORTS[sAction]);
                    let params = await getServiceParameters("GET", sPath);
                    let response = await processCRUDQ(params);
                    let iRecordsLeft = iPacket;
                    let iTop = top ? top : 100;
                    while (iRecordsLeft > 0) {
                        const sEntity = SRV_IMPORTS[sAction];
                        console.error(`Fetching ${iSkip} - ${iSkip + 100} records for entity ${sEntity}`);
                        let sPath = getPagePath(sEntity, iTop, iSkip);
                        let params = await getServiceParameters("GET", sPath);
                        console.error(`Fetching ${sPath}`);
                        let packetResponse = await processCRUDQ(params);
                        console.error(`Inserting ${iSkip} - ${iSkip + 100} records for entity ${srv.entities()[SRV_IMPORTS[sAction]]} into DB`);
                        // await UPSERT.into(srv.entities()[SRV_IMPORTS[sAction]]).entries(packetResponse);
                        await srv.create(srv.entities()[SRV_IMPORTS[sAction]]).entries(packetResponse);
                        iSkip += 100;
                        iRecordsLeft -= iTop;
                    }
                    return `Successfully imported/synced ${response.$count} entries from the API to the DB.`;
                } catch (error) {
                    console.error("Error during API call or database insert:", error);
                    // Fail loudly for better error handling
                    throw new Error("Data import failed: " + error.message);
                }
            });
        });
        return super.init();
    }
}
export default MyService;
