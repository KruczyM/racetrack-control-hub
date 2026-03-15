// checks employee access keays + delay for wrong

const process = require('node:process');

// helper for delayed re trying
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));


//important to use async as we don't want to bloc server from other users
//also using await needs async function to be used
async function verifyAccessKey(inputKey) {

    // create roles object
    const roles ={
        'FRONT_DESK_KEY': '/front-desk',
        'RACE_CONTROL_KEY': '/race-control',
        'TRACKER_KEY': '/lap-line-tracker'
    };

    //search inputKey from environmental variables
    //easier to check from our roles we know if env file would be huge
    const foundKey = Object.keys(roles).find( key => {
       return process.env[key] === inputKey
    });


    //return roles object if match is found - we will redirect to correct page
    if (foundKey) return roles[foundKey];

    //if not match wait and also return information that there was no match found this time
    else {
        await wait(500);
        return null;
    }

}

module.exports = { verifyAccessKey };