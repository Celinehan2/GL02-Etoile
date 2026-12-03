- author
- license
- description of the software
- how it works + installation
- changelog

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