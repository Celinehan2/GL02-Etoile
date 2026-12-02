import CLI from "@caporal/core";
const cli = CLI.default;

cli
    .version('')
    .version('0.1')

    // SPEC_1
    .command('importBP','Import and check if <file> is a valid BaseProspect file')
    .argument('<file>', 'The file to import')
    .option('-s, --strict', 'Stop the import if error instead of ignoring the lines', { validator : cli.BOOLEAN, default: false })
    .action(({args, options, logger}) => {
        importBaseProspect(args.file, 0, 0);
    })

    // SPEC_2
    .command('importVC','Import and check if <file> is a valid Vcard file')
    .argument('<file>', 'The file to import')
    .option('-s, --strict', 'Stop the import if error instead of ignoring the lines', { validator : cli.BOOLEAN, default: false })
    .action(({args, options, logger}) => {

    })

    // SPEC_3
    .command('toBP','Transform the vCard data into the base Prospect structure')
    .action(({args, options, logger}) => {

    })

    // SPEC_4
    .command('checkDoubles','Check doubles in data')
    .action(({args, options, logger}) => {

    })

    // SPEC_5
    .command('deleteDoubles','Let user to choose which doubles to keep in data')
    .action(({args, options, logger}) => {
        
    })

    // SPEC_6
    .command('exportBP','Create Base Prospect file with the data')
    .argument('<path>', 'The path to the file to export')
    .action(({args, options, logger}) => {
        
    })

    // SPEC_7
    .command('exportVC','Create vCard file with the data')
    .argument('<path>', 'The path to the file to export')
    // Find how to do actions with args for --domaine
    .action(({args, options, logger}) => {
        
    })

    // SPEC_8
    .command('view','Display a synthesis of the different stats')
    .action(({args, options, logger}) => {
        
    })

    // SPEC_9
    .command('history','Display a history of the different exchanges')
    .argument('<name>', 'The name of the company to follow the exchanges')
    .action(({args, options, logger}) => {
        
    })

cli.run(process.argv.slice(2));