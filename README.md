TO ADD
- license

Author : 
Loris Vullion - loris.vullion@utt.fr

How to use the app.
Command : node cli.js <option>
Option :
importBP <file> - Import prospects from <file> with file being a base project (.bp)
checkDoubles - Will go thru the base prospects list and will show how many doubles there is
chooseDoubles - Will fetch all the doubles and display them for you to choose which one to keep
exportBP <path> - Export all the prospects by domain in a file specified by the path argument
history <name> - Shows a history of the contacts made for a same company sorted by date 


How to launch the app :
1. Made sure the node_modules are installed with the command : npm install
2. Move to the cli/ directory
3. Launch with the command : node cli.js <option>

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