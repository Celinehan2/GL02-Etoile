import fs from 'fs';

// SPEC_1
function importBaseProspect(file, options, base) {
    fs.readFile(file, 'utf8', function (err,data) {
        if (err) {
            // Error code 2
		    return 2;
		}

        console.log(data);
        
    })
    // If option --strict stop function after first error
}

// SPEC_2
function importvCard(file, options) {

}

// SPEC_3
function convertProspects(contacts) {

}

// SPEC_4
function detectDoubles(contacts) {

}

// SPEC_5
function chooseDoubles(doubles) {

}

// SPEC_6
function exportBaseProspect(path) {

}

// SPEC_7
function exportvCard(domains, path) {

}

// SPEC_8
function viewEverything(options) {

}

// SPEC_9
function chronologicalView(name) {

}