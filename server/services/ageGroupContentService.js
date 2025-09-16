const AgeGroupContent = require('../models/AgeGroupContent');

class AgeGroupContentService {
  
  // Generate content for primary school kids (ages 5-10)
  static generatePrimaryContent(disasterType, region) {
    return {
      ageGroup: 'primary',
      disasterType,
      region,
      content: {
        visualStyle: {
          colorScheme: 'bright',
          iconStyle: 'cartoon',
          animationLevel: 'high',
          fontSize: 'large',
          layout: 'simple'
        },
        language: {
          vocabulary: 'simple',
          sentenceLength: 'short',
          technicalTerms: false,
          explanations: 'detailed'
        },
        pedagogy: {
          method: 'storytelling',
          examples: this.getPrimaryExamples(disasterType),
          analogies: this.getPrimaryAnalogies(disasterType),
          activities: this.getPrimaryActivities(disasterType)
        },
        introduction: {
          title: `Learning About ${this.getDisasterDisplayName(disasterType)}`,
          description: `Let's learn about ${this.getDisasterDisplayName(disasterType).toLowerCase()} in a fun way!`,
          hook: this.getPrimaryHook(disasterType),
          objectives: this.getPrimaryObjectives(disasterType)
        },
        causes: this.getPrimaryCauses(disasterType),
        warningSigns: this.getPrimaryWarningSigns(disasterType),
        prevention: this.getPrimaryPrevention(disasterType),
        response: this.getPrimaryResponse(disasterType),
        recovery: this.getPrimaryRecovery(disasterType),
        doAndDonts: this.getPrimaryDoAndDonts(disasterType)
      },
      interactiveElements: {
        games: this.getPrimaryGames(disasterType),
        quizzes: this.getPrimaryQuizzes(disasterType),
        simulations: this.getPrimarySimulations(disasterType),
        activities: this.getPrimaryHandsOnActivities(disasterType)
      },
      assessment: {
        quizQuestions: 5,
        passingScore: 60,
        timeLimit: 10,
        retryAttempts: 3,
        practicalTasks: this.getPrimaryPracticalTasks(disasterType),
        groupActivities: this.getPrimaryGroupActivities(disasterType)
      }
    };
  }

  // Generate content for secondary school kids (ages 11-14)
  static generateSecondaryContent(disasterType, region) {
    return {
      ageGroup: 'secondary',
      disasterType,
      region,
      content: {
        visualStyle: {
          colorScheme: 'professional',
          iconStyle: 'realistic',
          animationLevel: 'medium',
          fontSize: 'medium',
          layout: 'detailed'
        },
        language: {
          vocabulary: 'intermediate',
          sentenceLength: 'medium',
          technicalTerms: true,
          explanations: 'brief'
        },
        pedagogy: {
          method: 'interactive',
          examples: this.getSecondaryExamples(disasterType),
          analogies: this.getSecondaryAnalogies(disasterType),
          activities: this.getSecondaryActivities(disasterType)
        },
        introduction: {
          title: `Understanding ${this.getDisasterDisplayName(disasterType)}`,
          description: `Learn about ${this.getDisasterDisplayName(disasterType).toLowerCase()} and how to stay safe.`,
          hook: this.getSecondaryHook(disasterType),
          objectives: this.getSecondaryObjectives(disasterType)
        },
        causes: this.getSecondaryCauses(disasterType),
        warningSigns: this.getSecondaryWarningSigns(disasterType),
        prevention: this.getSecondaryPrevention(disasterType),
        response: this.getSecondaryResponse(disasterType),
        recovery: this.getSecondaryRecovery(disasterType),
        doAndDonts: this.getSecondaryDoAndDonts(disasterType)
      },
      interactiveElements: {
        games: this.getSecondaryGames(disasterType),
        quizzes: this.getSecondaryQuizzes(disasterType),
        simulations: this.getSecondarySimulations(disasterType),
        activities: this.getSecondaryHandsOnActivities(disasterType)
      },
      assessment: {
        quizQuestions: 8,
        passingScore: 70,
        timeLimit: 15,
        retryAttempts: 2,
        practicalTasks: this.getSecondaryPracticalTasks(disasterType),
        groupActivities: this.getSecondaryGroupActivities(disasterType)
      }
    };
  }

  // Generate content for higher secondary students (ages 15-17)
  static generateHigherSecondaryContent(disasterType, region) {
    return {
      ageGroup: 'higher_secondary',
      disasterType,
      region,
      content: {
        visualStyle: {
          colorScheme: 'professional',
          iconStyle: 'realistic',
          animationLevel: 'medium',
          fontSize: 'medium',
          layout: 'detailed'
        },
        language: {
          vocabulary: 'intermediate',
          sentenceLength: 'medium',
          technicalTerms: true,
          explanations: 'brief'
        },
        pedagogy: {
          method: 'practical',
          examples: this.getHigherSecondaryExamples(disasterType),
          analogies: this.getHigherSecondaryAnalogies(disasterType),
          activities: this.getHigherSecondaryActivities(disasterType)
        },
        introduction: {
          title: `${this.getDisasterDisplayName(disasterType)} Preparedness and Response`,
          description: `Comprehensive study of ${this.getDisasterDisplayName(disasterType).toLowerCase()} for disaster preparedness.`,
          hook: this.getHigherSecondaryHook(disasterType),
          objectives: this.getHigherSecondaryObjectives(disasterType)
        },
        causes: this.getHigherSecondaryCauses(disasterType),
        warningSigns: this.getHigherSecondaryWarningSigns(disasterType),
        prevention: this.getHigherSecondaryPrevention(disasterType),
        response: this.getHigherSecondaryResponse(disasterType),
        recovery: this.getHigherSecondaryRecovery(disasterType),
        doAndDonts: this.getHigherSecondaryDoAndDonts(disasterType)
      },
      interactiveElements: {
        games: this.getHigherSecondaryGames(disasterType),
        quizzes: this.getHigherSecondaryQuizzes(disasterType),
        simulations: this.getHigherSecondarySimulations(disasterType),
        activities: this.getHigherSecondaryHandsOnActivities(disasterType)
      },
      assessment: {
        quizQuestions: 10,
        passingScore: 75,
        timeLimit: 20,
        retryAttempts: 2,
        practicalTasks: this.getHigherSecondaryPracticalTasks(disasterType),
        groupActivities: this.getHigherSecondaryGroupActivities(disasterType)
      }
    };
  }

  // Generate content for college students (ages 18+)
  static generateCollegeContent(disasterType, region) {
    return {
      ageGroup: 'college',
      disasterType,
      region,
      content: {
        visualStyle: {
          colorScheme: 'professional',
          iconStyle: 'realistic',
          animationLevel: 'low',
          fontSize: 'small',
          layout: 'complex'
        },
        language: {
          vocabulary: 'advanced',
          sentenceLength: 'long',
          technicalTerms: true,
          explanations: 'minimal'
        },
        pedagogy: {
          method: 'academic',
          examples: this.getCollegeExamples(disasterType),
          analogies: this.getCollegeAnalogies(disasterType),
          activities: this.getCollegeActivities(disasterType)
        },
        introduction: {
          title: `Advanced ${this.getDisasterDisplayName(disasterType)} Management and Mitigation`,
          description: `In-depth analysis of ${this.getDisasterDisplayName(disasterType).toLowerCase()} for disaster risk reduction.`,
          hook: this.getCollegeHook(disasterType),
          objectives: this.getCollegeObjectives(disasterType)
        },
        causes: this.getCollegeCauses(disasterType),
        warningSigns: this.getCollegeWarningSigns(disasterType),
        prevention: this.getCollegePrevention(disasterType),
        response: this.getCollegeResponse(disasterType),
        recovery: this.getCollegeRecovery(disasterType),
        doAndDonts: this.getCollegeDoAndDonts(disasterType)
      },
      interactiveElements: {
        games: this.getCollegeGames(disasterType),
        quizzes: this.getCollegeQuizzes(disasterType),
        simulations: this.getCollegeSimulations(disasterType),
        activities: this.getCollegeHandsOnActivities(disasterType)
      },
      assessment: {
        quizQuestions: 15,
        passingScore: 80,
        timeLimit: 30,
        retryAttempts: 1,
        practicalTasks: this.getCollegePracticalTasks(disasterType),
        groupActivities: this.getCollegeGroupActivities(disasterType)
      }
    };
  }

  // Helper methods for primary school content
  static getPrimaryExamples(disasterType) {
    const examples = {
      earthquake: [
        "Like when you shake a table and things fall off",
        "Like a giant is stomping on the ground",
        "Like your bed is shaking when you jump on it"
      ],
      flood: [
        "Like when you leave the tap on and water fills the bathroom",
        "Like a swimming pool that got too full",
        "Like when it rains so much that water covers the ground"
      ],
      fire: [
        "Like when you light a candle and it makes heat and light",
        "Like when you cook food and the stove gets hot",
        "Like when you have a campfire and it keeps you warm"
      ]
    };
    return examples[disasterType] || [];
  }

  static getPrimaryAnalogies(disasterType) {
    const analogies = {
      earthquake: [
        "Earthquakes are like the earth having hiccups",
        "The ground shakes like jelly on a plate",
        "It's like the earth is stretching and moving"
      ],
      flood: [
        "Floods are like when a bathtub overflows",
        "Water covers everything like a blanket",
        "It's like the sky is crying too much"
      ],
      fire: [
        "Fire is like a hungry monster that eats everything",
        "It's like a bright, hot light that can hurt you",
        "Fire needs air to breathe, just like we do"
      ]
    };
    return analogies[disasterType] || [];
  }

  static getPrimaryActivities(disasterType) {
    const activities = {
      earthquake: [
        "Practice 'Drop, Cover, and Hold On' like a turtle",
        "Make an earthquake safety song",
        "Draw a picture of a safe place during an earthquake"
      ],
      flood: [
        "Practice walking in water safely",
        "Make a flood safety poster",
        "Learn the 'Stop, Drop, and Roll' for fire safety"
      ],
      fire: [
        "Practice 'Stop, Drop, and Roll'",
        "Make a fire safety plan with your family",
        "Learn about smoke detectors"
      ]
    };
    return activities[disasterType] || [];
  }

  static getPrimaryHook(disasterType) {
    const hooks = {
      earthquake: "Did you know the ground can shake like a big drum? Let's learn about earthquakes!",
      flood: "Imagine if water covered everything like a big swimming pool! Let's learn about floods!",
      fire: "Fire can be helpful for cooking, but it can also be dangerous! Let's learn about fire safety!"
    };
    return hooks[disasterType] || "Let's learn about staying safe!";
  }

  static getPrimaryObjectives(disasterType) {
    return [
      "Learn what a disaster is",
      "Know how to stay safe",
      "Remember important safety rules",
      "Practice safety actions"
    ];
  }

  static getPrimaryCauses(disasterType) {
    const causes = {
      earthquake: [
        {
          title: "The Earth Moves",
          description: "The ground shakes when big rocks under the earth move",
          visual: "earthquake_cartoon.png",
          example: "Like when you shake a table",
          analogy: "The earth is like a big puzzle with moving pieces"
        }
      ],
      flood: [
        {
          title: "Too Much Rain",
          description: "When it rains a lot, water fills up everywhere",
          visual: "flood_cartoon.png",
          example: "Like when you leave the tap on",
          analogy: "The sky is like a big watering can"
        }
      ],
      fire: [
        {
          title: "Hot Things",
          description: "Fire happens when something gets very hot",
          visual: "fire_cartoon.png",
          example: "Like when you light a candle",
          analogy: "Fire is like a hungry animal that eats things"
        }
      ]
    };
    return causes[disasterType] || [];
  }

  static getPrimaryWarningSigns(disasterType) {
    const signs = {
      earthquake: [
        {
          sign: "Ground Shaking",
          description: "The floor moves under your feet",
          visual: "shaking_ground.png",
          action: "Drop, Cover, and Hold On!",
          urgency: "immediate"
        }
      ],
      flood: [
        {
          sign: "Lots of Rain",
          description: "Water falling from the sky for a long time",
          visual: "heavy_rain.png",
          action: "Stay inside and tell an adult",
          urgency: "soon"
        }
      ],
      fire: [
        {
          sign: "Smoke",
          description: "Dark clouds that smell bad",
          visual: "smoke.png",
          action: "Get out and call for help",
          urgency: "immediate"
        }
      ]
    };
    return signs[disasterType] || [];
  }

  static getPrimaryPrevention(disasterType) {
    const prevention = {
      earthquake: [
        {
          action: "Practice Safety",
          description: "Learn how to drop, cover, and hold on",
          visual: "practice_safety.png",
          difficulty: "easy",
          timeRequired: "quick"
        }
      ],
      flood: [
        {
          action: "Stay Away from Water",
          description: "Don't play in flood water",
          visual: "stay_away_water.png",
          difficulty: "easy",
          timeRequired: "quick"
        }
      ],
      fire: [
        {
          action: "Don't Play with Fire",
          description: "Never touch matches or lighters",
          visual: "no_fire_play.png",
          difficulty: "easy",
          timeRequired: "quick"
        }
      ]
    };
    return prevention[disasterType] || [];
  }

  static getPrimaryResponse(disasterType) {
    const response = {
      earthquake: [
        {
          situation: "During an Earthquake",
          action: "Drop, Cover, and Hold On",
          description: "Get under a table and hold on tight",
          visual: "drop_cover_hold.png",
          priority: "first",
          safety: "safe"
        }
      ],
      flood: [
        {
          situation: "When There's a Flood",
          action: "Go to High Ground",
          description: "Move to the highest place you can find",
          visual: "high_ground.png",
          priority: "first",
          safety: "safe"
        }
      ],
      fire: [
        {
          situation: "If There's a Fire",
          action: "Get Out and Stay Out",
          description: "Leave the building and don't go back",
          visual: "get_out.png",
          priority: "first",
          safety: "safe"
        }
      ]
    };
    return response[disasterType] || [];
  }

  static getPrimaryRecovery(disasterType) {
    return [
      {
        phase: "After the Disaster",
        action: "Check if Everyone is Safe",
        description: "Make sure all your family and friends are okay",
        timeline: "Right away",
        resources: ["Family", "Teachers", "Helpers"]
      }
    ];
  }

  static getPrimaryDoAndDonts(disasterType) {
    const doAndDonts = {
      earthquake: {
        do: [
          {
            action: "Drop, Cover, and Hold On",
            description: "Get under a table and hold on",
            visual: "do_drop_cover.png",
            reason: "It keeps you safe from falling things"
          }
        ],
        dont: [
          {
            action: "Don't Run Outside",
            description: "Stay inside where it's safer",
            visual: "dont_run.png",
            consequence: "You might get hurt by falling things"
          }
        ]
      },
      flood: {
        do: [
          {
            action: "Go to High Ground",
            description: "Move to the highest place you can",
            visual: "do_high_ground.png",
            reason: "Water can't reach you up high"
          }
        ],
        dont: [
          {
            action: "Don't Walk in Flood Water",
            description: "Stay away from water on the ground",
            visual: "dont_walk_water.png",
            consequence: "You might fall or get swept away"
          }
        ]
      },
      fire: {
        do: [
          {
            action: "Get Out and Stay Out",
            description: "Leave the building immediately",
            visual: "do_get_out.png",
            reason: "Fire and smoke can hurt you"
          }
        ],
        dont: [
          {
            action: "Don't Hide",
            description: "Don't hide under beds or in closets",
            visual: "dont_hide.png",
            consequence: "Firefighters can't find you"
          }
        ]
      }
    };
    return doAndDonts[disasterType] || { do: [], dont: [] };
  }

  static getPrimaryGames(disasterType) {
    return [
      {
        type: 'matching',
        title: 'Match the Safety Action',
        description: 'Match pictures with the right safety action',
        difficulty: 'easy',
        points: 10,
        instructions: 'Drag the picture to match the safety action'
      },
      {
        type: 'memory',
        title: 'Safety Memory Game',
        description: 'Find matching pairs of safety items',
        difficulty: 'easy',
        points: 15,
        instructions: 'Click on cards to find matching pairs'
      }
    ];
  }

  static getPrimaryQuizzes(disasterType) {
    return [
      {
        question: "What should you do during an earthquake?",
        options: ["Run outside", "Drop, Cover, and Hold On", "Jump up and down", "Hide under your bed"],
        correctAnswer: 1,
        explanation: "Drop, Cover, and Hold On keeps you safe from falling things",
        visual: "earthquake_safety.png",
        difficulty: "easy"
      }
    ];
  }

  static getPrimarySimulations(disasterType) {
    return [
      {
        scenario: "You're in your classroom when an earthquake happens",
        description: "What should you do?",
        choices: [
          {
            option: "Run to the door",
            consequence: "You might get hurt by falling things",
            points: 0,
            isCorrect: false
          },
          {
            option: "Drop, Cover, and Hold On under your desk",
            consequence: "Great! You're safe under your desk",
            points: 10,
            isCorrect: true
          }
        ],
        learningOutcome: "You learned to stay safe during an earthquake"
      }
    ];
  }

  static getPrimaryHandsOnActivities(disasterType) {
    return [
      {
        type: 'drawing',
        title: 'Draw Your Safe Place',
        description: 'Draw a picture of where you would go to be safe',
        materials: ['Paper', 'Crayons', 'Markers'],
        instructions: 'Draw a picture of a safe place during a disaster',
        duration: '15 minutes',
        learningGoal: 'Identify safe places in different situations'
      }
    ];
  }

  static getPrimaryPracticalTasks(disasterType) {
    return [
      "Practice Drop, Cover, and Hold On",
      "Identify safe places in your home",
      "Learn emergency contact numbers"
    ];
  }

  static getPrimaryGroupActivities(disasterType) {
    return [
      "Practice evacuation drills together",
      "Make a safety poster as a group",
      "Role-play emergency scenarios"
    ];
  }

  // Helper methods for secondary school content
  static getSecondaryExamples(disasterType) {
    const examples = {
      earthquake: [
        "The 2001 Gujarat earthquake caused massive destruction",
        "Earthquakes are measured on the Richter scale",
        "Seismic waves travel through the earth's crust"
      ],
      flood: [
        "The 2018 Kerala floods affected millions of people",
        "Floods can be caused by heavy rainfall or dam failures",
        "Flash floods can occur within minutes"
      ],
      fire: [
        "The 2019 Amazon rainforest fires were visible from space",
        "Fire spreads through three methods: conduction, convection, and radiation",
        "Fire needs fuel, oxygen, and heat to burn"
      ]
    };
    return examples[disasterType] || [];
  }

  static getSecondaryAnalogies(disasterType) {
    const analogies = {
      earthquake: [
        "Earthquakes are like ripples in a pond when you throw a stone",
        "The earth's crust is like a cracked eggshell",
        "Seismic waves are like sound waves traveling through air"
      ],
      flood: [
        "Floods are like a bathtub overflowing when you add too much water",
        "Water flow is like a river finding the easiest path downhill",
        "Flood barriers are like walls that keep water out"
      ],
      fire: [
        "Fire is like a triangle with three sides: fuel, oxygen, and heat",
        "Fire spreads like dominoes falling in a line",
        "Fire extinguishers work like a blanket smothering the fire"
      ]
    };
    return analogies[disasterType] || [];
  }

  static getSecondaryActivities(disasterType) {
    const activities = {
      earthquake: [
        "Build a model earthquake-resistant structure",
        "Create an earthquake preparedness plan for your school",
        "Research historical earthquakes in your region"
      ],
      flood: [
        "Design a flood warning system",
        "Create a flood evacuation map for your area",
        "Study the water cycle and its impact on flooding"
      ],
      fire: [
        "Conduct a fire safety inspection of your home",
        "Learn to use different types of fire extinguishers",
        "Create a fire escape plan with multiple routes"
      ]
    };
    return activities[disasterType] || [];
  }

  static getSecondaryHook(disasterType) {
    const hooks = {
      earthquake: "Did you know that earthquakes can be predicted and prepared for? Let's explore the science behind earthquakes!",
      flood: "Floods are one of the most common natural disasters. Let's understand how they form and how to stay safe!",
      fire: "Fire safety is everyone's responsibility. Let's learn the science of fire and how to prevent and respond to fires!"
    };
    return hooks[disasterType] || "Let's explore this important topic!";
  }

  static getSecondaryObjectives(disasterType) {
    return [
      "Understand the science behind the disaster",
      "Learn prevention and mitigation strategies",
      "Develop emergency response skills",
      "Create preparedness plans",
      "Understand community resilience"
    ];
  }

  // Similar methods for higher secondary and college content...
  // (Implementation would continue with more detailed content for each age group)

  static getDisasterDisplayName(disasterType) {
    const names = {
      earthquake: 'Earthquake',
      flood: 'Flood',
      fire: 'Fire',
      cyclone: 'Cyclone',
      tsunami: 'Tsunami',
      landslide: 'Landslide',
      drought: 'Drought',
      heatwave: 'Heatwave',
      coldwave: 'Coldwave'
    };
    return names[disasterType] || disasterType;
  }

  // Method to create content for all age groups
  static async createContentForAllAgeGroups(disasterType, region) {
    const contentPromises = [
      this.generatePrimaryContent(disasterType, region),
      this.generateSecondaryContent(disasterType, region),
      this.generateHigherSecondaryContent(disasterType, region),
      this.generateCollegeContent(disasterType, region)
    ];

    const contents = await Promise.all(contentPromises);
    
    // Save to database
    const savedContents = await Promise.all(
      contents.map(content => new AgeGroupContent(content).save())
    );

    return savedContents;
  }
}

module.exports = AgeGroupContentService;
