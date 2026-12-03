export class Prospect {
    constructor({name, lastname, company, fonction, email, tel1, tel2, remarque, domain}) {
     this.name = name 
     this.lastname = lastname
     this.company = company
     this.fonction = fonction
     this.email = email
     this.tel1 = tel1
     this.tel2 = tel2
     this.remarque = remarque
     this.domain = domain
    }

    // Get date from remarque
    get date() {

        // Regex
        const regex = /.*(\d\d\/\d\d\/\d\d).*$/

        // Exec regex
        const date = regex.exec(this.remarque)
        
        if (date != null) {
            const ddmmyy = date[1].split('/')
                        
            // Return a date object by re arranging the date format
            return new Date( '20'+ddmmyy[2], ddmmyy[1], ddmmyy[0]) 
        } else {
            return null
        }

    }

}