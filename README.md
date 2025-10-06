# Augment the Design of a Concept: EventRecommendation
An algorithm that matches users with upcoming events. This implementation focuses on the core concept of recommending events based on user preferences with both manual and AI-assisted suggestions.

## Original Concept Specification

**concept** EventRecommendation[Event, User]

**purpose** Provide personalized and filtered event recommendations for users based on their interests and timing preferences, ensuring users discover relevant and upcoming events.

**principle** A user can receive recommendations based on the interests associated with them and the event. They can choose to filter the list of all possible events by location in addition to any given time frame in the future, as well as on an interest. The concept itself does not assume knowledge of an event’s status or any other external system constraints.

**states**

    a set of Events with
        an eventName String
        an eventTime Date
        a duration Number
        a location String
        a description String
        a set of relevantInterests Strings

    a set of Users with
        a set of interests Strings

    a set of GlobalInterests with
      a name String

**actions**

getRecommendedEvents (user: User, location: String): (events: Set of Events)

    requires: user exists, location is a non-empty string

    effects: returns a set of Events for events set in the given location based on overlap between the user's set of interests and the events' set of relevant interests provided.

filterEventsByInterest (user: User, location: String, interest: String): (events: Set of Events)

    requires: user exists, location and interest are non-empty strings

    effects: returns a set of Events for events set in the given location that include the given interest in their sets of relevant interests, sorted in chronological order.

filterEventsByTime (user: User, location: String, startTime: Date, endTime: Date): (events: Set of Events)

    requires: user exists, location in a non-empty string, startTime < endTime, neither of which have happened yet.

    effects: returns a set of Events for events set in the given location between the given time frame, sorted in chronological order.

addEvent (user: User, eventName: String, eventTime: Date, duration: Number, location: String, description: String, relevantInterests: Set of Strings): (event: Event)

  requires: user exists, eventName and location are non-empty Strings, eventTime is in the future, all items in relevantInterests must be included in the set of GlobalInterests.

  effects: creates an event with the given information, and returns this event

removeEvent (event: Event) 

  requires: event exists

  effects: removes this event from the set of all events


## AI-Augmented Concept Specification

**concept** EventRecommendation[Event]

**purpose**: Provide personalized event recommendations based on a set of interests, with optional AI-augmented ranking, allowing users to discover events.

**principle**: Recommendations are generated from a pool of events. Events are prioritized by relevance, which is determined according to overlap with a provided set of interests. Filters by location, time, or specific interests are supported. An LLM can take in event characteristics and user interests to produce ranked recommendations. Recommendations remain available without AI, but AI augmentation improves prioritization without requiring direct input.

**states**

    a set of Events with
        an eventName String
        an eventTime Date
        a duration Number
        an eventID String
        a location String
        a description String
        a set of relevantInterests Strings

**actions**

getRecommendedEvents (interests: Set of Strings, location: String): (events: Set of Events)

  requires: location is a non-empty string

  effects: returns events in the location, ranked by overlap between the given interests and the relevant interests of all events; ties broken chronologically

filterEventsByInterest (interests: Set of Strings, interest: String, events: Set of Events): (events: Set of Events)

  requires: events is a subset of all existing Events, interest is a non-empty String

  effects: returns events that include the given interest, ranked first by the number of overlapping interests with interests, then chronologically.

filterEventsByTime (events: Set of Events, startTime: Date, endTime: Date): (events: Set of Events)

  requires: startTime < endTime (both in the future), events is a subset of all existing Events

  effects: returns the subset of events from the given set which fall between the given time frame, sorted first by the number of overlapping interests with interests, then chronologically.

getAugmentedRecommendedEvents (interests: Set of Strings, context: Map<String, Any>, location: String): (events: Set of Events)

  requires: location is a non-empty String

  effects: Calls an LLM with the provided context and the set of candidate events for the given location. The LLM analyzes intersection between the context and event characteristics, returning a ranked set of recommended eventIDs. If the AI component is unavailable, the system defaults to getRecommendedEvents.

addEvent (eventName: String, eventTime: Date, duration: Number, location: String, description: String, relevantInterests: Set of Strings): (event: Event)

  requires: eventName and location are non-empty Strings, eventTime is in the future

  effects: creates an event with the given information, and returns this event

removeEvent (event: Event) 

  requires: event exists

  effects: removes this event from the set of all events

# Design the User Interaction

## Sketches of Envisioned Interaction

![UI Sketch with AI Augmentation](/ui_sketch.jpeg)

## Brief User Journey

A user wants to find an event to attend this upcoming weekend in their city. They have been using Circle for the past couple weeks, and have already attended 3 events. They sign into Circle and are prompted to navigate to the Discovery Page. Since they have enabled AI suggestions, an LLM takes in user context and the set of candidate events to generate ranked recommendations. T

he Discovery Page is populated with these events prioritized by relevance, considering the user's interests and past interactions. The user notices that they want to narrow the search to only events happening over the weekend, so they apply a date filter. The page updates dynamically, incorporating the filter into the LLM’s ranking to produce a refined list of weekend events.

If the AI-generated recommendations fail to produce meaningful results—due to an error or unexpected output—the user sees a clear notification and can choose either to retry generating augmented recommendations or temporarily disable AI suggestions. At any time, the user can switch between AI-powered and standard recommendations, ensuring they remain in control of their discovery experience. 

# Explore richer test cases and prompts

Use npm run test command to run these test cases successfully.

## Test Case 1: Tests conflicting interests and multiple relevant events

In this case, a user expresses interest in both music and art, which overlap with the provided candidate events (concert, art exhibit, music and art festival). The goal was to see if the AI-augmented recommendation system could identify and prioritize events that matched both interests.Using the original prompt, which instructed the LLM to consider relevantInterests and event descriptions and to rank events by interest overlap and chronologically, the LLM successfully recommended events aligned with the user’s interests. However, it occasionally prioritized only one interest, such as music, when multiple events had overlapping categories, highlighting a need for stronger guidance on balancing multiple interest overlaps. A possible mitigation could involve prompting the LLM to explicitly weigh events that satisfy more than one interest higher. At first, it only returned one recommendation, but this was mitigated by altering the critical requirements to emphasize an emphasis on returning "ALL events" with relevant interests to the user.

## Test Case 2: Interests Implicit in Description Only

This test case minimized the number of interests that were tied to candidate events, mimicking the input of events into the system that do not fully capture all relevant interests that users may be looking for. The description for these test cases is more indicative of what a user may be looking for. The user expressed interest in “music” and “AI,” and the candidate events included a coding meetup mentioning AI in the description, an AI panel with a relevant interest tag, and a music jam with no explicit interest tags, all in New York City. A modified prompt emphasized that the LLM should consider both relevantInterests and textual descriptions to infer alignment with the user’s interests. This adjustment helped the LLM identify events with implicit interest matches. However, the LLM sometimes missed subtle keywords if they were not explicitly tagged, indicating a need for either stronger prompt phrasing or illustrative examples demonstrating how to extract interests from descriptions.

## Test Case 3: Large Candidate Pool with Context Bias

In the third test case, we challenged the system with a large candidate pool and context-driven prioritization. The user was interested in “tech,” and the context indicated a goal of networking. Candidate events in San Francisco included Python workshops, a career networking event, a music festival, and a hackathon. The prompt was further refined to instruct the LLM to use the context to adjust ranking, prioritizing events with professional development relevance when networking was specified. While the LLM successfully elevated relevant events such as the career networking event, it occasionally still recommended events with high interest overlap but low contextual relevance, like the hackathon or music festival. This suggests further prompt refinements are needed to balance interest alignment and context weighting, potentially by assigning relative importance to each factor. However, it often did recommend the career networking event as the highest recommended event, showing that it did prioritize the context as part of the output.

# Add validators to your code. 

In our code, we validate explicitly look for 3 issues, which we append to an array called 'issues'. First, we check if our returned string from the LLM is either null or not an Object. Then, we check if the event name that we are returning is valid. Lastly, we ensure that the event from the recommendation actually exists. This ensures that our LLM hasn't hallucinated and is accurately returning valid events.
