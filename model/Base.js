import { importBaseProspect, importvCard, exportvCard, checkDoubles, chooseDoubles } from "../services/services.js";
import fs from 'fs';

export class Base {
    constructor() {
        this.prospects = []
        this.vcards = []
    }

    // Import a BaseProspect file
    importBP(file, args) {

        // Call function from service
        const statusCode = importBaseProspect(file, args, this);

        // Change log depending of the status code
        if (statusCode == 0) {
            console.log('Importing BaseProspect file suceeded');
        } else if (statusCode == 2) {
            console.err('Couldn\'t import BaseProspect file, error when opening the file');
        } else {
            console.err('Couldn\'t import BaseProspect file, error on syntaxe');
        }
    }

    // Import a vCard file as prospects
    importVC(file, args) {

        const statusCode = importvCard(file, args, this);

        if (statusCode == 0) {
            console.log('Importing vCard file suceeded');
        } else if (statusCode == 2) {
            console.error('Couldn\'t import vCard file, error when opening the file');
        } else {
            console.error('Couldn\'t import vCard file, error on syntaxe');
        }
    }

    // Export the prospects of the domains in a created vCard file
    exportVC(path, domains) {

        const statusCode = exportvCard(this.prospects, domains, path);

        if (statusCode == 3) {
            console.error('Couldn\'t export vCard file, unknown domain or no prospect for it');
        } else if (statusCode == 2) {
            console.error('Couldn\'t export vCard file, error when writing the file');
        }
    }

    checkDoubles() {
        const result = checkDoubles(this.prospects)
        
        console.log('There is ' + result[1].length + ' doubles');
        return result
    }

    chooseDoubles() {
        // Get doubles and the list without doubles
        const result = this.checkDoubles()

        // Split in two variable
        const newProspectsList = result[0] // This one contains the prospects without any doubles
        const doubles = result[1] // This one is only the variables (it's a table so every same doubles are in a list)

        // Choosing doubles
        const doubleToKeep = chooseDoubles(doubles)

        // Add the ex-doubles to the list of clean one
        doubleToKeep.forEach(p => {
            newProspectsList.push(p)
        })

        // The list of base is the prospects
        this.prospects = [... newProspectsList]
    }

    addProspect(prospect) {        
        this.prospects.push(prospect)
    }

    // Sort the prospects into a table by matching the domains
    sortByDomains() {
        const listDomains = []
        const listOfList = []

        // For each prospects
        this.prospects.forEach(prospect => {
            
            // If it's domain is in the list of domain
            if (listDomains.includes(prospect.domain)) {

                // We add it in the right one
                listDomains.forEach((domain, index) => {
                    if (domain == prospect.domain) {
                        listOfList[index].push(prospect)
                    }
                })

            } else {
                // Other wise we push it in another list and add it's domain in the list of domain
                listDomains.push(prospect.domain)
                listOfList.push([prospect])
            }
        });
        
        return listOfList
    }

    // Export in a created Base Prospects file
    createBP(path) {

        let data = ''

        const listSorted = this.sortByDomains()

        // Sort by domains and for each domains
       listSorted.forEach(domain => {
            
            // Add prelude
            data += '### Domaine : ' + domain[0].domain;

            // Add each prosects
            domain.forEach(prospect => { 
                               
                data += `
Nom : ${prospect.lastname}
Prénom : ${prospect.name}
Entreprise : ${prospect.company}
Fonction : ${prospect.function }
Email : ${prospect.email}
Téléphone1 : ${prospect.tel1}
Téléphone2 : ${prospect.tel2}
Remarque : ${prospect.remarque}`
            });

            data += '\n'
        });

        // Add the end tag
        data += 'END'

        // console.log(data);

        try {
            fs.writeFileSync(path, data)
            console.log(this.prospects.length + ' prospects exported to ' + path +' !');
        } catch (e) {
            console.error('Impossible to export the prospects to ' + path + ' : ' + e);
        }

    }

    // Display the number of prospects by domain
    showStats() {

        if (this.prospects.length < 1) {
            console.log('The base is empty, no stats to show');
            return 3
        }

        const listSorted = this.sortByDomains()

        // Biggest domains first
        listSorted.sort((a, b) => b.length - a.length)

        const biggest = listSorted[0].length
        const longestName = Math.max(...listSorted.map(domain => (domain[0].domain || '(no domain)').length))

        console.log('PROSPECTS BY DOMAIN :');

        listSorted.forEach(domain => {

            const name = domain[0].domain || '(no domain)'
            const percent = Math.round(domain.length * 100 / this.prospects.length)
            const bar = '#'.repeat(Math.max(1, Math.round(domain.length * 30 / biggest)))

            console.log(name.padEnd(longestName) + '  ' + bar.padEnd(30) + '  ' + String(domain.length).padStart(3) + '  (' + percent + '%)');
        })

        console.log('TOTAL : ' + this.prospects.length + ' prospects in ' + listSorted.length + ' domains');
        console.log('BIGGEST DOMAIN : ' + (listSorted[0][0].domain || '(no domain)') + ' (' + biggest + ')');

        return 0
    }

    showHistory(name) {
        
        const prospectsFromCompany = []

        
        this.prospects.forEach(p => {

            if (p.company == name) {

                prospectsFromCompany.push(p)  
                
            }   
        })



        if (prospectsFromCompany.length < 1) {
            console.log('No prospect for company name \'' + name + '\'');   
            return
        }


        const listSorted =  prospectsFromCompany.sort((a,b) => {
            if (a.date == null) {
                return -1
            }

            if (b.date == null) {
                return 1
            }

            if (a.date < b.date) {
                return -1
            } else if (a.date >= b.date) {
                return 1
            }
            return 0
        })

        console.log('CONTACTS HISTORY FOR '+name+' :');
        
        // Shows result
        listSorted.forEach(p => {
            
            const date = p.date ? p.date.getDate() +'/'+p.date.getMonth()+'/'+p.date.getFullYear() : 'Pas de date'
            console.log('['+date+']  '+p.name+' '+p.lastname+'   '+(p.remarque == '' ? 'Pas de remarque' : p.remarque));
        })
        
    }
}