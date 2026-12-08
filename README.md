Name : RegistreTPE

License : MIT

Author : 
Loris Vullion - loris.vullion@utt.fr
Imad Adnane - imad.adnane@utt.fr
Sebastian-Andrei Potrivitu - sebastian.potrivitu@utt.fr
Céline Han - celine.han@utt.fr

How to launch the app :
1. Made sure the node_modules are installed with the command : npm install
2. Move to the cli/ directory
3. Command `node cli.js <command>` :
    - importBP <file> : import a BaseProspect file
    - importVC <file> [-s] : import a vCard file, the contacts without domain (no CATEGORIES) are ignored, with -s the first corrupted card stops the import
    - checkDoubles / chooseDoubles : check the doubles / choose the one to keep
    - exportBP <path> : export the prospects in a BaseProspect file
    - exportVC <path> -d "<domain1>,<domain2>" : export the prospects of the domains in a vCard file (4.0)
    - view : number of prospects by domain
    - history <company> : history of the contacts of a company

Structure :
cli/ 
    - cli.js : contains the code of the cli program
formats/
    - contains the different file to be parsed, exported...
model/
    - Base.js : class use to contains the data imported and to be exported
    - Prospect.js : class to represent a prospect
services/
    - services.js : contains the different function to use


Changelog:
1.0 - First version of the software