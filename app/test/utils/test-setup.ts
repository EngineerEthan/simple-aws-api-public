import { TableSetupUtil } from './table-setup.js';

async function setupTestEnvironment(): Promise<void> {
	console.log('Setting up test environment...');

	const tableSetup = new TableSetupUtil();

	try {
		await tableSetup.createTestTable();
		console.log('Test environment setup completed successfully!');
	} catch (error) {
		console.error('Failed to setup test environment:', error);
		process.exit(1);
	} finally {
		tableSetup.destroy();
	}
}

setupTestEnvironment().catch(console.error);
