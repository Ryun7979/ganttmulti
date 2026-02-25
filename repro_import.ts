
import { validateImportData, DEFAULT_SETTINGS } from './utils';

const testCases = [
    {
        name: "Valid tasks array",
        input: JSON.stringify([
            { id: "1", name: "Task 1", startDate: "2024-01-01", endDate: "2024-01-05", progress: 0 }
        ])
    },
    {
        name: "Valid object with tasks array",
        input: JSON.stringify({
            tasks: [
                { id: "1", name: "Task 1", startDate: "2024-01-01", endDate: "2024-01-05", progress: 0 }
            ]
        })
    },
    {
        name: "Empty array",
        input: JSON.stringify([])
    },
    {
        name: "Empty tasks in object",
        input: JSON.stringify({ tasks: [] })
    },
    {
        name: "Missing tasks property",
        input: JSON.stringify({ appName: "test" })
    }
];

testCases.forEach(tc => {
    console.log(`--- Testing: ${tc.name} ---`);
    try {
        const result = validateImportData(tc.input, DEFAULT_SETTINGS);
        console.log(`Success: Found ${result.tasks.length} tasks`);
    } catch (err: any) {
        console.log(`Error: ${err.message}`);
    }
});
