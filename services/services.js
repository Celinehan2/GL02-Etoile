import fs from 'fs';
import { Prospect } from '../model/Prospect.js';
import reader from "readline-sync";

// SPEC_1
export function importBaseProspect(file, options, base) {

    if (!file.name.includes('.bp')) {
        return 2
    }

    // Open file 
    const data = fs.readFileSync(file, 'utf8')

        let n = 0

        // Spliting in multiples lines 
        const lines = data.split('\n')

        let domain = ''        
        let temp = {}
        lines.forEach((line) => {

            // Split a line in a key and a value
            const tokens = line.split(':')

            // Filling the temp accordingly
            switch (tokens[0].trim()) {
                case '### Domaine':
                    domain = tokens[1].trim()
                    break;
                case 'Nom':
                    temp.lastname = tokens[1].trim()
                    break;
                case 'Prénom':
                    temp.name = tokens[1].trim()
                    break;
                case 'Entreprise':
                    temp.company = tokens[1].trim()
                    break;
                case 'Fonction':
                    temp.fonction = tokens[1].trim()
                    break;
                case 'Email':
                    temp.email = tokens[1].trim()
                    break;
                case 'Téléphone1':
                    temp.tel1 = tokens[1].trim()
                    break;
                case 'Téléphone2':
                    temp.tel2 = tokens[1].trim()
                    break;
                case 'Remarque':  
                
                    // Remarque is the end of the prospect so we add it to the base
                    temp.remarque = tokens[1].trim()
                    base.addProspect(new Prospect({...temp, domain:domain}))
                    
                    console.log('Prospect added to the base');
                    n+=1
                    break;
                default:
                    break;
            }
        })
        
        console.log(n +' prospects got added to the base');

    return 0
}

// SPEC_2 and 3
function importvCard(file, options) {

}

// SPEC_4 - Check for doubles
export function checkDoubles(prospects) {

    const doubles = []

    let prospectsCloned = [...prospects];
    const newProspects = []

    // For each of the prospects
    while (prospectsCloned.length > 0) {
        const p1 = prospectsCloned.pop()

        const sameDoubles = []
        const cleanedList = []
        
        // We check each of the remaining prospects
        while (prospectsCloned.length > 0) {
            const p2 = prospectsCloned.pop()
            
            // If it a double we add it to the list of doubles
            if ((p1.email == p2.email) || (p1.name == p2.name && p1.lastname == p2.lastname && p1.company == p2.company)) {                
                sameDoubles.push(p2)
            } else { // If not we put it in the clean list
                cleanedList.push(p2)
            } 
        }

        // The prospects remaining is only the one in the clean list
        prospectsCloned = [...cleanedList]

        // If there is doubles
        if (sameDoubles.length > 0) {
            sameDoubles.push(p1) // We add the one we were testing
            doubles.push(sameDoubles) // And we add the list of same doubles in the list of doubles
        } else {
            newProspects.push(p1) // Otherwise it goes in the new list
        }

    }

    // We return both list
    return [newProspects, doubles]
}

// SPEC_5 - Choose between doubles
export function chooseDoubles(doubles) {

    // List of the doubles we gonna keep
    const doubleToKeep = []

    doubles.forEach( double => {

        console.log('There is ' + double.length + ' doubles for ' + double[0].email);

        // Displaying every possibility
        double.forEach((p, index) => {
            console.log('['+(index+1)+'] : ');
            
            console.log(p);
        })
     
        // Ask for a choice
        let choice = 0;
        
        while (!Number.isInteger(choice) || choice > double.length || choice <= 0) {
            const answer = reader.question("Choose which one you want to keep : ",{ hideEchoBack: false });
            choice = Number.parseInt(answer)              
        }
        console.log('You choose to keep the n° ' + choice);
        doubleToKeep.push(double[choice-1])
    })

    return doubleToKeep
}

// SPEC_7
function exportvCard(domains, path) {

}

// SPEC_9
function chronologicalView(name) {

}