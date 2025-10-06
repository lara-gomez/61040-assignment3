/**
 * DayPlanner Test Cases
 * 
 * Demonstrates both manual scheduling and LLM-assisted scheduling
 */

import { EventRecommendation } from './event-recommendation';
import { GeminiLLM, Config } from './gemini-llm';

/**
 * Load configuration from config.json
 */
function loadConfig(): Config {
    try {
        const config = require('../config.json');
        return config;
    } catch (error) {
        console.error('❌ Error loading config.json. Please ensure it exists with your API key.');
        console.error('Error details:', (error as Error).message);
        process.exit(1);
    }
}

/**
 * Test Case 1: Tests conflicting interests and multiple relevant events
 */
export async function testConflictingInterests(): Promise<void> {
    console.log('\n🧪 TEST CASE 1: Conflicting Interests');
    console.log('==================================');

    const recommender = new EventRecommendation()
    const config = loadConfig();
    const llm = new GeminiLLM(config);

    // Add some events
    recommender.addEvent('Concert', new Date('2025-10-30T20:00:00'), 120, 'Boston', 'Rock concert', ['rock', 'music', 'live event']);
    recommender.addEvent('Art Exhibit', new Date('2025-10-20T18:00:00'), 90, 'Boston', 'Modern art', ['art', 'gallery', 'museum']);
    recommender.addEvent('Music & Art Fest', new Date("2025-10-25T17:00"), 180, 'Boston', "Outdoor festival", ["music", "art"]);

    const interests = ['music', 'art']
    const context = {}

    console.log('\n📋 Initial state - show all events unsorted:');
    recommender.displayRecommendations(recommender.getEvents());

    const recs = await recommender.getAugmentedRecommendedEvents(interests, context, 'Boston', llm);

    console.log('\n🎯 Final recommendations after LLM assignment:');
    recommender.displayRecommendations(recs);
}

/**
 * Test Case 2: Interests Implicit in Description Only
 */
export async function testEventDescriptions(): Promise<void> {
    console.log('\n🧪 TEST CASE 2: Grab Recommendation from Event Description');
    console.log('==================================');

    const recommender = new EventRecommendation()
    const config = loadConfig();
    const llm = new GeminiLLM(config);

    // Add some events
    recommender.addEvent('Coding Meetup', new Date("2025-11-01T18:00"), 120, 'Boston', 'Workshop on Python and AI', []);
    recommender.addEvent('AI Panel', new Date("2025-11-02T19:00"), 90, 'Boston', 'Panel about future of AI', ['tech']);
    recommender.addEvent('Music Jam', new Date("2025-10-25T17:00"), 120, 'Boston', "Local band rock concert", []);

    const interests = ["music", "AI"]
    const context = {}

    console.log('\n📋 Initial state - show all events unsorted:');
    recommender.displayRecommendations(recommender.getEvents());

    const recs = await recommender.getAugmentedRecommendedEvents(interests, context, 'Boston', llm);

    console.log('\n🎯 Final recommendations after LLM assignment:');
    recommender.displayRecommendations(recs);
}

/**
 * Test Case 3: Large Candidate Pool with Context Bias
 */
export async function testContext(): Promise<void> {
    console.log('\n🧪 TEST CASE 3: Large Candidate Pool with Context Bias');
    console.log('==================================');

    const recommender = new EventRecommendation()
    const config = loadConfig();
    const llm = new GeminiLLM(config);

    // Add some events
    recommender.addEvent('Python Workshop', new Date("2025-12-01T10:00"), 120, 'Boston', 'Beginner Python coding', ["tech"]);
    recommender.addEvent('Career Networking', new Date("2025-12-01T18:00"), 90, 'Boston', 'Meet local tech professionals', ['career']);
    recommender.addEvent('Music Festival', new Date("2025-12-02T20:00"), 120, 'Boston', "Local rock bands", ["music"]);
    recommender.addEvent('Hackathon', new Date("2025-12-03T09:00"), 24*60, 'Boston', '24-hour coding challenge', ["tech"]);

    const interests = ["tech"]
    const context = {"goal": "networking"}

    console.log('\n📋 Initial state - show all events unsorted:');
    recommender.displayRecommendations(recommender.getEvents());

    const recs = await recommender.getAugmentedRecommendedEvents(interests, context, 'Boston', llm);

    console.log('\n🎯 Final recommendations after LLM assignment:');
    recommender.displayRecommendations(recs);
}

/**
 * Main function to run all test cases
 */
async function main(): Promise<void> {
    console.log('🎓 EventRecommendation Test Suite');
    console.log('========================\n');
    
    try {
        await testConflictingInterests();

        await testEventDescriptions();

        await testContext();
        
        console.log('\n🎉 All test cases completed successfully!');
        
    } catch (error) {
        console.error('❌ Test error:', (error as Error).message);
        process.exit(1);
    }
}

// Run the tests if this file is executed directly
if (require.main === module) {
    main();
}
