import { importBaseProspect, checkDoubles, chooseDoubles } from "../services/services.js";

export class Base {
    constructor() {
        this.prospects = []
        this.vcards = []
    }

    importBP(file, args) {
        const statusCode = importBaseProspect(file, args, this);

        if (statusCode == 0) {
            console.log('Importing BaseProspect file suceeded');
        } else if (statusCode == 2) {
            console.err('Couldn\'t import BaseProspect file, error when opening the file');
        } else {
            console.err('Couldn\'t import BaseProspect file, error on syntaxe');
        }
    }

    importVC(file, args) {

    }

    checkDoubles() {
        const result = checkDoubles(this.prospects)
        
        console.log('There is ' + result[1].length + ' doubles');
        return result
    }

    chooseDoubles() {
        const result = this.checkDoubles()

        const newProspectsList = result[0]
        const doubles = result[1]

        const doubleToKeep = chooseDoubles(doubles)

        newProspectsList.push(doubleToKeep)

        this.prospects = [... newProspectsList]
    }

    addProspect(prospect) {        
        this.prospects.push(prospect)
    }

    // Sort the prospects into a table by matching the domains
    sortByDomains() {
        const listDomains = []
        const listOfList = []

        this.prospects.forEach(prospect => {
            
            if (listDomains.includes(prospect.domain)) {

                listDomains.forEach((domain, index) => {
                    if (domain == prospect.domain) {
                        listOfList[index].push(prospect)
                    }
                })

            } else {
                listDomains.push(prospect.domain)
                listOfList.push([prospect])
            }
        });
        
        return listOfList
    }

    createBP() {
        let data = ''

        this.sortByDomains().forEach(domain => {
            
            data += '### Domaine : ' + domain[0].domain;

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

        data += 'END'

        console.log(data);
        
    }
}