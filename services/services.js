import fs from 'fs';
import crypto from 'crypto';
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

// Clean a text to compare it : lowercase, no accents, no dash, no extra spaces
export function normTxt(text) {
    return (text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/-/g, ' ').replace(/\s+/g, ' ').trim()
}

// Lowercase an email, empty if the format is wrong
export function normMail(email) {
    const mail = (email || '').trim().toLowerCase()
    return /^[a-z0-9._+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(mail) ? mail : ''
}

// Keep only the digits and the +, french prefix becomes 0, empty if too short
export function normTel(tel) {
    let result = (tel || '').replace(/[^\d+]/g, '')
    result = result.replace(/^(\+33|0033)/, '0')
    return result.replace(/\D/g, '').length < 6 ? '' : result
}

// Split a vCard value on a separator (not the escaped ones) and remove the escapes
function splitVCard(value, separator) {
    const parts = []
    let current = ''

    for (let i = 0; i < value.length; i++) {
        if (value[i] == '\\' && i + 1 < value.length) {
            // Escaped character : \n is a new line, the others are the character itself
            current += (value[i + 1] == 'n' || value[i + 1] == 'N') ? '\n' : value[i + 1]
            i++
        } else if (value[i] == separator) {
            parts.push(current.trim())
            current = ''
        } else {
            current += value[i]
        }
    }
    parts.push(current.trim())

    return parts
}

// Two prospects with the exact same data
function sameProspect(p1, p2) {
    return ['name', 'lastname', 'company', 'fonction', 'email', 'tel1', 'tel2', 'remarque', 'domain'].every(key => p1[key] == p2[key])
}

// SPEC_2 and 3
export function importvCard(file, options, base) {

    // Open file
    let data
    try {
        data = fs.readFileSync(file, 'utf8')
    } catch (e) {
        return 2
    }

    let n = 0
    let cards = 0
    let ignored = 0
    let personal = 0
    let already = 0

    // Unfolding the long lines and spliting in multiples lines
    const lines = data.replace(/\r/g, '').replace(/\n[ \t]/g, '').split('\n')

    let temp = null
    let tels = []
    let workEmail = false

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim()

        // Empty line
        if (line == '') {
            continue
        }

        // Line without a key
        const index = line.indexOf(':')
        if (index == -1) {
            if (options.strict) {
                return 3
            }
            continue
        }

        // Split a line in a key (with its parameters) and a value
        const head = line.slice(0, index).toUpperCase()
        // (the group prefix like item1. is removed)
        const key = head.split(';')[0].split('.').pop()
        const value = line.slice(index + 1).trim()

        // Data outside of a card
        if (temp == null && key != 'BEGIN') {
            if (options.strict) {
                return 3
            }
            continue
        }

        // Filling the temp accordingly
        switch (key) {
            case 'BEGIN':
                temp = { name: '', lastname: '', company: '', fonction: '', email: '', remarque: '', domain: '' }
                tels = []
                workEmail = false
                cards += 1
                break;
            case 'N':
                // Lastname;Firstname;...
                temp.lastname = splitVCard(value, ';')[0]
                temp.name = splitVCard(value, ';')[1] || ''
                break;
            case 'FN':
                // Only used if there is no N
                if (!temp.lastname && !temp.name) {
                    const names = splitVCard(value, ';')[0].split(' ')
                    temp.lastname = names.pop()
                    temp.name = names.join(' ')
                }
                break;
            case 'ORG':
                temp.company = splitVCard(value, ';')[0]
                break;
            case 'TITLE':
                temp.fonction = splitVCard(value, ';')[0]
                break;
            case 'ROLE':
                // Only used if there is no TITLE
                if (temp.fonction == '') {
                    temp.fonction = splitVCard(value, ';')[0]
                }
                break;
            case 'EMAIL':
                // The first one, but the work one has priority
                if (temp.email == '' || (head.includes('WORK') && !workEmail)) {
                    temp.email = normMail(value)
                    workEmail = head.includes('WORK')
                }
                break;
            case 'TEL':
                // The two first different ones
                const tel = normTel(value.replace('tel:', ''))

                if (tel != '' && !tels.includes(tel) && tels.length < 2) {
                    tels.push(tel)
                }
                break;
            case 'NOTE':
                // ; becomes , and a new line before a date becomes ; (other new lines become a space)
                temp.remarque = value.replace(/\\?;/g, ',').replace(/\\,/g, ',')
                    .replace(/\\n\s*(?=\d\d\/\d\d\/\d\d)/gi, '; ').replace(/\\n/gi, ' ')
                    .replace(/\\\\/g, '\\').trim()
                break;
            case 'CATEGORIES':
                // The first category is the domain
                temp.domain = splitVCard(value, ',')[0]
                break;
            case 'END':
                // END is the end of the prospect so we check it, and add it to the base
                if (temp.lastname == '') {
                    console.log('Warning : card ' + cards + ' ignored, no name');
                    ignored += 1
                } else if (temp.email == '' && tels.length == 0) {
                    console.log('Warning : card ' + cards + ' ignored, no email nor phone');
                    ignored += 1
                } else {
                    // The domain is the same as one of the base even if the case or the accents are different
                    const sameDomain = base.prospects.find(p => normTxt(p.domain) == normTxt(temp.domain))
                    if (sameDomain != undefined) {
                        temp.domain = sameDomain.domain
                    }

                    const prospect = new Prospect({...temp, tel1: tels[0] || '', tel2: tels[1] || ''})

                    if (temp.domain == '') {
                        // Without domain it's a personal contact
                        personal += 1
                    } else if (base.prospects.some(p => sameProspect(p, prospect))) {
                        // Already in the base so importing twice doesn't create doubles
                        already += 1
                    } else {
                        base.addProspect(prospect)

                        console.log('Prospect added to the base');
                        n+=1
                    }
                }

                // In strict mode the first corrupted card stops the import
                if (options.strict && ignored > 0) {
                    return 3
                }
                temp = null
                break;
            default:
                break;
        }
    }

    // No card at all
    if (cards == 0) {
        return 3
    }

    console.log(n +' prospects got added to the base');
    console.log(ignored + ' corrupted cards ignored, ' + personal + ' personal contacts (no domain) ignored, ' + already + ' already in the base');

    return 0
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
// Escape a text for a vCard value
function escapeVCard(text) {
    return (text || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}

// Cut a line longer than 75 bytes (the next lines begin with a space)
function foldLine(line) {
    let result = ''
    let current = ''
    let size = 0

    for (const char of line) {
        const bytes = Buffer.byteLength(char)

        if (size + bytes > 75) {
            result += current + '\r\n '
            current = char
            size = 1 + bytes
        } else {
            current += char
            size += bytes
        }
    }

    return result + current
}

// Stable identifier (UUID v5) made from a text
function uuidV5(text) {
    const hash = crypto.createHash('sha1').update(Buffer.from('6ba7b8109dad11d180b400c04fd430c8', 'hex')).update(text, 'utf8').digest()
    hash[6] = (hash[6] & 0x0f) | 0x50
    hash[8] = (hash[8] & 0x3f) | 0x80
    const hex = hash.subarray(0, 16).toString('hex')

    return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20)
}

// Most recent date of the remarque, written like a REV (empty if no date)
function lastDate(remarque) {
    const regex = /(\d\d)\/(\d\d)\/(\d{4}|\d\d)/g
    let last = ''
    let found

    while ((found = regex.exec(remarque || '')) != null) {
        const year = found[3].length == 2 ? '20' + found[3] : found[3]

        // Date that doesn't exist
        if (found[2] < 1 || found[2] > 12 || found[1] < 1 || found[1] > 31) {
            continue
        }

        if (year + found[2] + found[1] > last) {
            last = year + found[2] + found[1]
        }
    }

    return last == '' ? '' : last + 'T000000Z'
}

// Returns 0 if ok, 2 if the file can't be written, 3 if unknown domain or no prospect
export function exportvCard(prospects, domains, path) {

    // Domains are compared without case nor accents
    const wanted = domains.map(domain => normTxt(domain))

    // A domain without any prospect is unknown
    const unknown = domains.filter(domain => !prospects.some(p => normTxt(p.domain) == normTxt(domain)))
    if (unknown.length > 0) {
        console.error('No prospect for the domain(s) : ' + unknown.join(', '));
        return 3
    }

    const selected = prospects.filter(p => wanted.includes(normTxt(p.domain)) && p.lastname != '')
    if (selected.length == 0) {
        console.error('No prospect to export for these domains');
        return 3
    }

    let data = ''

    selected.forEach(p => {

        // Same key as the doubles : the email if there is one, otherwise name, firstname and company
        const key = normMail(p.email) != '' ? 'm:' + normMail(p.email) : 'n:' + normTxt(p.lastname) + '|' + normTxt(p.name) + '|' + normTxt(p.company)

        const card = ['BEGIN:VCARD', 'VERSION:4.0']
        card.push('FN:' + escapeVCard((p.name + ' ' + p.lastname).trim()))
        card.push('N:' + escapeVCard(p.lastname) + ';' + escapeVCard(p.name) + ';;;')

        if (p.company) card.push('ORG:' + escapeVCard(p.company))
        if (p.fonction) card.push('TITLE:' + escapeVCard(p.fonction))
        if (p.email) card.push('EMAIL:' + escapeVCard(p.email))
        if (p.tel1) card.push('TEL;VALUE=text;TYPE=voice:' + escapeVCard(p.tel1))
        if (p.tel2) card.push('TEL;VALUE=text;TYPE=voice:' + escapeVCard(p.tel2))
        if (p.remarque) card.push('NOTE:' + escapeVCard(p.remarque.replace(/;\s*(?=\d\d\/\d\d\/\d\d)/g, '\n')))

        card.push('CATEGORIES:' + escapeVCard(p.domain))

        const rev = lastDate(p.remarque)
        if (rev != '') card.push('REV:' + rev)

        card.push('UID:urn:uuid:' + uuidV5(key))
        card.push('END:VCARD')

        card.forEach(line => {
            data += foldLine(line) + '\r\n'
        })
    })

    try {
        fs.writeFileSync(path, data, 'utf8')
    } catch (e) {
        console.error('Impossible to export the prospects to ' + path + ' : ' + e);
        return 2
    }

    console.log(selected.length + ' prospects exported to ' + path + ' !');

    return 0
}

// SPEC_9
function chronologicalView(name) {

}