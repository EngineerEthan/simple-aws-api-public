import { TableSetupUtil } from './table-setup.js';

async function cleanDatabase(): Promise<void> {
	const tableSetup = new TableSetupUtil();

	try {
		console.log('Clearing test database...');
		await tableSetup.clearTableData();
		console.log('Test database cleared successfully');
	} catch (error) {
		console.error('Failed to clear test database:', error);
		process.exit(1);
	} finally {
		tableSetup.destroy();
	}
}

cleanDatabase();
