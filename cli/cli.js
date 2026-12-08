import CLI from "@caporal/core";
import { Base } from "../model/Base.js";
import fs from 'fs';
import { Prospect } from "../model/Prospect.js";

const cli = CLI.default;

// Initialize a base
const base = new Base();

try {
    // Retrieve data from the persitent memory
    const data = JSON.parse(fs.readFileSync('../formats/data.json')) ;

    // If there is data, update the base
    if (data) {

        // For each prospects-like object found, push a new Prospect in the base
        data.prospects.forEach(p => {
            base.prospects.push(new Prospect(p))
        });

        base.vcards = data.vcards
    }
} catch {
    console.log('No memory found to retrieve.');
}



cli
    .version('')
    .version('0.1')

    // SPEC_1
    .command('importBP','Import and check if <file> is a valid BaseProspect file')
    .argument('<file>', 'The file to import')
    .option('-s, --strict', 'Stop the import if error instead of ignoring the lines', { validator : cli.BOOLEAN, default: false })
    .action(({args, options, logger}) => {
        base.importBP(args.file,options)
        
        end()
    })

    // SPEC_2 and 3 TODO
    .command('importVC','Import VCard file as prospects')
    .argument('<file>', 'The file to import')
    .option('-s, --strict', 'Stop the import if error instead of ignoring the lines', { validator : cli.BOOLEAN, default: false })
    .action(({args, options, logger}) => {
        base.importVC(args.file, options)

        end()
    })

    // SPEC_4
    .command('checkDoubles','Check doubles in data')
    .action(({args, options, logger}) => {
        base.checkDoubles()

        end()
    })

    // SPEC_5
    .command('chooseDoubles','Let user to choose which doubles to keep in data')
    .action(({args, options, logger}) => {
        base.chooseDoubles()
        end()
    })

    // SPEC_6
    .command('exportBP','Create Base Prospect file with the data')
    .argument('<path>', 'The path to the file to export')
    .action(({args, options, logger}) => {
        base.createBP(args.path)
        end()
    })

    // SPEC_7 
    .command('exportVC','Create vCard file with the data')
    .argument('<path>', 'The path to the file to export')
    .option('-d, --domaine <domaines>', 'The domains to export, separated by a comma', { validator : cli.ARRAY, required: true })
    .action(({args, options, logger}) => {
        base.exportVC(args.path, options.domaine)

        end()
    })

    // SPEC_8
    .command('view','Display a synthesis of the different stats')
    .action(({args, options, logger}) => {
        base.showStats()

        end()
    })

    // SPEC_9
    .command('history','Display a history of the different exchanges')
    .argument('<name>', 'The name of the company to follow the exchanges')
    .action(({args, options, logger}) => {
        base.showHistory(args.name)
        end()
    })

cli.run(process.argv.slice(2));

// Write in a JSON file for persitent memory
function end() {
    fs.writeFileSync('../formats/data.json', JSON.stringify(base))
}