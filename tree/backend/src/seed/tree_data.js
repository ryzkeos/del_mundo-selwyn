export const HUB = {
  "name": "Dairy Pathway",
  "body": "Start here. Pick a product group, choose a product and make each decision to follow the path from milk to a finished, safe product."
};

export const CATEGORIES = [
  {
    "name": "Milk",
    "tone": "milk",
    "body": "Drinking milk in its main forms.",
    "products": [
      {
        "name": "Fresh Milk",
        "storage": "chilled",
        "body": "Heat treated milk sold chilled.",
        "question": "How will the milk be heat treated?",
        "options": [
          {
            "label": "HTST Pasteurization",
            "make": [
              "Chill raw milk to 4 C or below on arrival.",
              "Filter and standardize the fat.",
              "Heat to 72 C for 15 seconds.",
              "Cool right away to 4 C or below."
            ],
            "pack": [
              "Fill clean bottles or cartons in a clean room.",
              "Seal and print the batch code and use by date."
            ],
            "store": [
              "Keep at 0 to 4 C all the way to the shelf.",
              "Shelf life is about 7 to 10 days."
            ],
            "sum": "HTST milk keeps about 7 to 10 days when held at 4 C or colder."
          },
          {
            "label": "Batch Pasteurization",
            "make": [
              "Chill raw milk to 4 C or below on arrival.",
              "Heat the vat to 63 C and hold for 30 minutes.",
              "Cool right away to 4 C or below."
            ],
            "pack": [
              "Fill bottles by hand or with a small filler.",
              "Seal and label with the batch and date."
            ],
            "store": [
              "Keep at 0 to 4 C.",
              "Use within about 5 to 7 days."
            ],
            "sum": "Batch pasteurized milk suits small producers and keeps about 5 to 7 days chilled."
          }
        ]
      },
      {
        "name": "UHT Milk",
        "storage": "ambient",
        "body": "Long life milk that keeps at room temperature.",
        "question": "Which pack will it use?",
        "options": [
          {
            "label": "Aseptic Carton",
            "make": [
              "Standardize and homogenize the milk.",
              "Heat to 135 to 150 C for 2 to 5 seconds.",
              "Cool quickly in a closed system."
            ],
            "pack": [
              "Fill sterile cartons in an aseptic filler.",
              "Seal and print the batch code and date."
            ],
            "store": [
              "Store unopened packs at room temperature, away from sun.",
              "Shelf life is about 6 months unopened.",
              "Chill after opening and use within 3 days."
            ],
            "sum": "UHT milk in aseptic cartons keeps about 6 months unopened. Chill it once opened."
          },
          {
            "label": "Sterilized Bottle",
            "make": [
              "Standardize and homogenize the milk.",
              "Fill bottles first and seal them.",
              "Heat the sealed bottles to about 115 C for 15 to 20 minutes."
            ],
            "pack": [
              "Cool the bottles slowly to avoid cracks.",
              "Label with the batch and date."
            ],
            "store": [
              "Store at room temperature, away from sun.",
              "Chill after opening and use within 3 days."
            ],
            "sum": "In bottle sterilized milk keeps for months at room temperature until opened."
          }
        ]
      },
      {
        "name": "Flavored Milk",
        "storage": "chilled",
        "body": "Milk with cocoa, coffee or fruit.",
        "question": "Which flavor base will you use?",
        "options": [
          {
            "label": "Chocolate",
            "make": [
              "Mix cocoa, sugar and a stabilizer into milk.",
              "Heat to 72 C for 15 seconds or higher.",
              "Homogenize, then cool to 4 C."
            ],
            "pack": [
              "Fill sealed bottles or cartons.",
              "Print the batch code and date."
            ],
            "store": [
              "Keep at 0 to 4 C.",
              "Shake before serving. Shelf life is about 7 to 10 days."
            ],
            "sum": "Chocolate milk needs a stabilizer and a steady 4 C chill. It keeps about 7 to 10 days."
          },
          {
            "label": "Coffee",
            "make": [
              "Mix brewed coffee extract and sugar into milk.",
              "Heat to 72 C for 15 seconds or higher.",
              "Homogenize, then cool to 4 C."
            ],
            "pack": [
              "Fill sealed bottles or cartons.",
              "Print the batch code and date."
            ],
            "store": [
              "Keep at 0 to 4 C.",
              "Shelf life is about 7 to 10 days."
            ],
            "sum": "Coffee milk follows the same chilled path and keeps about 7 to 10 days."
          }
        ]
      }
    ]
  },
  {
    "name": "Cheese",
    "tone": "cheese",
    "body": "Fresh and aged cheeses.",
    "products": [
      {
        "name": "Fresh Cheese",
        "storage": "chilled",
        "body": "Soft, mild cheese eaten within days, like kesong puti.",
        "question": "Which coagulant will you use?",
        "options": [
          {
            "label": "Rennet",
            "make": [
              "Pasteurize the milk, then cool to 35 to 37 C.",
              "Add rennet and let it set for 30 to 45 minutes.",
              "Cut the curd and drain the whey.",
              "Salt lightly and press into molds."
            ],
            "pack": [
              "Wrap in clean wrap or pack in brine.",
              "Label with the date."
            ],
            "store": [
              "Keep at 2 to 4 C.",
              "Eat within 5 to 7 days."
            ],
            "sum": "Rennet fresh cheese is soft and mild. Keep it at 2 to 4 C and eat within a week."
          },
          {
            "label": "Food Acid",
            "make": [
              "Pasteurize the milk, then heat to about 80 C.",
              "Add citric acid or vinegar slowly until curds form.",
              "Drain the whey and salt the curd."
            ],
            "pack": [
              "Press into molds and wrap clean.",
              "Label with the date."
            ],
            "store": [
              "Keep at 2 to 4 C.",
              "Eat within 5 days."
            ],
            "sum": "Acid set cheese is quick to make and keeps about 5 days chilled."
          }
        ]
      },
      {
        "name": "Cheddar",
        "storage": "chilled",
        "body": "Hard cheese that is aged for flavor.",
        "question": "How long will it age?",
        "options": [
          {
            "label": "Mild, 2 to 3 Months",
            "make": [
              "Pasteurize the milk and add starter culture.",
              "Add rennet and cut the curd.",
              "Cook the curd to about 38 C.",
              "Cheddar the curd by stacking and turning the slabs, then mill and salt.",
              "Press the curd into molds."
            ],
            "pack": [
              "Wax or vacuum seal the blocks.",
              "Label with the make date."
            ],
            "store": [
              "Age at 4 to 10 C for 2 to 3 months.",
              "Keep chilled after cutting."
            ],
            "sum": "Mild cheddar ages 2 to 3 months at 4 to 10 C."
          },
          {
            "label": "Sharp, 9 to 12 Months",
            "make": [
              "Pasteurize the milk and add starter culture.",
              "Add rennet and cut the curd.",
              "Cook the curd to about 38 C.",
              "Cheddar the curd, mill, salt and press."
            ],
            "pack": [
              "Wax or vacuum seal the blocks.",
              "Label with the make date."
            ],
            "store": [
              "Age at 4 to 10 C for 9 to 12 months.",
              "Check the blocks every month."
            ],
            "sum": "Sharp cheddar needs 9 to 12 months of cool, steady aging."
          }
        ]
      },
      {
        "name": "Cream Cheese",
        "storage": "chilled",
        "body": "Smooth, tangy spread.",
        "question": "Which fat level will it have?",
        "options": [
          {
            "label": "Standard Fat",
            "make": [
              "Blend milk and cream to reach about 33 percent fat or more in the mix.",
              "Pasteurize and homogenize.",
              "Add culture and ferment to about pH 4.5 to 4.7.",
              "Heat, drain the whey and mix smooth."
            ],
            "pack": [
              "Fill tubs while hot and seal.",
              "Label with the batch and date."
            ],
            "store": [
              "Keep at 2 to 4 C.",
              "Shelf life is about 4 to 8 weeks sealed."
            ],
            "sum": "Standard cream cheese keeps several weeks sealed and chilled."
          },
          {
            "label": "Light Fat",
            "make": [
              "Use more milk than cream in the mix.",
              "Pasteurize and homogenize.",
              "Add culture and ferment to about pH 4.5 to 4.7.",
              "Add a stabilizer, then drain and mix smooth."
            ],
            "pack": [
              "Fill tubs while hot and seal.",
              "Label with the batch and date."
            ],
            "store": [
              "Keep at 2 to 4 C.",
              "Use within about 4 weeks."
            ],
            "sum": "Light cream cheese needs a stabilizer and keeps about 4 weeks chilled."
          }
        ]
      }
    ]
  },
  {
    "name": "Yogurt",
    "tone": "yogurt",
    "body": "Cultured and fermented milk.",
    "products": [
      {
        "name": "Set Yogurt",
        "storage": "chilled",
        "body": "Yogurt that sets in its own cup.",
        "question": "Which milk base will you use?",
        "options": [
          {
            "label": "Whole Milk",
            "make": [
              "Heat milk to 85 C for 30 minutes.",
              "Cool to 42 to 45 C.",
              "Add yogurt culture.",
              "Fill the cups right away.",
              "Incubate 4 to 6 hours until the pH is near 4.6."
            ],
            "pack": [
              "Seal the cups and cool fast to below 7 C.",
              "Print the batch code and date."
            ],
            "store": [
              "Keep at 4 C or colder.",
              "Shelf life is about 2 to 3 weeks."
            ],
            "sum": "Whole milk set yogurt is creamy and keeps about 2 to 3 weeks chilled."
          },
          {
            "label": "Low Fat Milk",
            "make": [
              "Heat milk to 85 C for 30 minutes.",
              "Add milk powder to raise the solids.",
              "Cool to 42 to 45 C and add the culture.",
              "Fill the cups and incubate 4 to 6 hours."
            ],
            "pack": [
              "Seal the cups and cool fast to below 7 C.",
              "Print the batch code and date."
            ],
            "store": [
              "Keep at 4 C or colder.",
              "Shelf life is about 2 to 3 weeks."
            ],
            "sum": "Low fat set yogurt needs extra milk solids to set firm."
          }
        ]
      },
      {
        "name": "Drinking Yogurt",
        "storage": "chilled",
        "body": "Pourable yogurt drink.",
        "question": "Will it be sweetened?",
        "options": [
          {
            "label": "Plain",
            "make": [
              "Make yogurt in a tank and ferment to pH 4.5 to 4.6.",
              "Break the gel by stirring.",
              "Dilute slightly and homogenize."
            ],
            "pack": [
              "Fill bottles and seal.",
              "Print the batch code and date."
            ],
            "store": [
              "Keep at 4 C or colder.",
              "Shelf life is about 2 to 3 weeks."
            ],
            "sum": "Plain drinking yogurt is stirred, smoothed and kept at 4 C."
          },
          {
            "label": "Sweetened",
            "make": [
              "Make yogurt in a tank and ferment to pH 4.5 to 4.6.",
              "Break the gel and add sugar syrup or fruit puree.",
              "Homogenize to keep it smooth."
            ],
            "pack": [
              "Fill bottles and seal.",
              "Print the batch code and date."
            ],
            "store": [
              "Keep at 4 C or colder.",
              "Shake before drinking."
            ],
            "sum": "Sweetened drinking yogurt keeps about 2 to 3 weeks chilled."
          }
        ]
      },
      {
        "name": "Greek Yogurt",
        "storage": "chilled",
        "body": "Thick, strained yogurt.",
        "question": "How will you strain it?",
        "options": [
          {
            "label": "Cloth Strain",
            "make": [
              "Make plain yogurt and chill it.",
              "Hang it in a clean cloth or fine bag.",
              "Drain the whey for several hours in the fridge."
            ],
            "pack": [
              "Pack into tubs and seal.",
              "Label with the date."
            ],
            "store": [
              "Keep at 4 C or colder.",
              "Use within 10 to 14 days."
            ],
            "sum": "Cloth strained Greek yogurt keeps about 10 to 14 days chilled."
          },
          {
            "label": "Centrifuge",
            "make": [
              "Make plain yogurt and warm it slightly.",
              "Separate the whey with a centrifuge.",
              "Cool the thick yogurt to 4 C."
            ],
            "pack": [
              "Fill tubs and seal.",
              "Print the batch code and date."
            ],
            "store": [
              "Keep at 4 C or colder.",
              "Shelf life is about 3 weeks."
            ],
            "sum": "Centrifuge strained yogurt is thick and consistent. Keep it at 4 C."
          }
        ]
      }
    ]
  },
  {
    "name": "Butter and Cream",
    "tone": "butter",
    "body": "Fat rich dairy products.",
    "products": [
      {
        "name": "Butter",
        "storage": "chilled",
        "body": "Churned milk fat.",
        "question": "Will it be salted?",
        "options": [
          {
            "label": "Salted",
            "make": [
              "Separate cream with about 35 to 40 percent fat.",
              "Pasteurize the cream at 85 to 90 C.",
              "Cool and age at 4 to 5 C for about 12 hours.",
              "Churn, drain the buttermilk and wash the grains.",
              "Work in 1 to 2 percent salt."
            ],
            "pack": [
              "Wrap in foil or parchment, or press into tubs.",
              "Label with the date."
            ],
            "store": [
              "Keep chilled at 4 C for up to 1 to 2 months.",
              "Freeze for longer storage."
            ],
            "sum": "Salted butter keeps about 1 to 2 months chilled, and longer frozen."
          },
          {
            "label": "Unsalted",
            "make": [
              "Separate cream with about 35 to 40 percent fat.",
              "Pasteurize the cream at 85 to 90 C.",
              "Cool and age at 4 to 5 C for about 12 hours.",
              "Churn, drain the buttermilk and wash the grains.",
              "Work the butter smooth without salt."
            ],
            "pack": [
              "Wrap in foil or parchment.",
              "Label with the date."
            ],
            "store": [
              "Keep chilled at 4 C and use within about 3 to 4 weeks.",
              "Freeze for longer storage."
            ],
            "sum": "Unsalted butter spoils faster. Keep it at 4 C and use it within a month."
          }
        ]
      },
      {
        "name": "Whipping Cream",
        "storage": "chilled",
        "body": "Cream that whips into peaks.",
        "question": "Which fat level will it have?",
        "options": [
          {
            "label": "Heavy, 35 Percent or More",
            "make": [
              "Separate cream and adjust fat to 35 percent or more.",
              "Pasteurize and homogenize lightly.",
              "Cool to 4 C."
            ],
            "pack": [
              "Fill clean cartons and seal.",
              "Print the batch code and date."
            ],
            "store": [
              "Keep at 0 to 4 C.",
              "Use within about 2 weeks."
            ],
            "sum": "Heavy cream whips firm. Keep it at 0 to 4 C."
          },
          {
            "label": "Light, 30 Percent",
            "make": [
              "Separate cream and adjust fat to about 30 percent.",
              "Pasteurize and cool to 4 C."
            ],
            "pack": [
              "Fill clean cartons and seal.",
              "Print the batch code and date."
            ],
            "store": [
              "Keep at 0 to 4 C.",
              "Use within about 2 weeks."
            ],
            "sum": "Light whipping cream whips softer and keeps about 2 weeks chilled."
          }
        ]
      }
    ]
  },
  {
    "name": "Frozen Dairy",
    "tone": "frozen",
    "body": "Ice cream and frozen treats.",
    "products": [
      {
        "name": "Ice Cream",
        "storage": "frozen",
        "body": "Frozen, whipped dairy dessert.",
        "question": "Which mix type will you use?",
        "options": [
          {
            "label": "Premium, High Fat",
            "make": [
              "Blend milk, cream, sugar and stabilizer for about 12 to 16 percent fat.",
              "Pasteurize at 69 C for 30 minutes or 80 C for 25 seconds.",
              "Homogenize and age at 4 C for 4 to 24 hours.",
              "Freeze while whipping in air."
            ],
            "pack": [
              "Fill tubs and close.",
              "Harden at minus 25 to minus 30 C."
            ],
            "store": [
              "Store at minus 18 C or colder.",
              "Do not let it thaw and refreeze."
            ],
            "sum": "Premium ice cream is rich and dense. Store it at minus 18 C or colder."
          },
          {
            "label": "Standard Fat",
            "make": [
              "Blend milk, cream, sugar and stabilizer for about 10 to 12 percent fat.",
              "Pasteurize at 69 C for 30 minutes or 80 C for 25 seconds.",
              "Homogenize and age at 4 C for 4 to 24 hours.",
              "Freeze while whipping in air."
            ],
            "pack": [
              "Fill tubs and close.",
              "Harden at minus 25 to minus 30 C."
            ],
            "store": [
              "Store at minus 18 C or colder.",
              "Do not let it thaw and refreeze."
            ],
            "sum": "Standard ice cream is lighter. Store it at minus 18 C or colder."
          }
        ]
      },
      {
        "name": "Frozen Yogurt",
        "storage": "frozen",
        "body": "Tangy frozen dessert.",
        "question": "When will the live cultures be added?",
        "options": [
          {
            "label": "After Pasteurizing",
            "make": [
              "Pasteurize the milk and sugar mix and cool it.",
              "Add yogurt culture and ferment.",
              "Freeze while whipping in air."
            ],
            "pack": [
              "Fill tubs and close.",
              "Harden at minus 25 to minus 30 C."
            ],
            "store": [
              "Store at minus 18 C or colder.",
              "Serve soft or hard."
            ],
            "sum": "Culture added after heat keeps live cultures in the frozen treat."
          },
          {
            "label": "Heat Treated Base",
            "make": [
              "Make yogurt first, then heat treat the whole mix.",
              "Cool to 4 C and age.",
              "Freeze while whipping in air."
            ],
            "pack": [
              "Fill tubs and close.",
              "Harden at minus 25 to minus 30 C."
            ],
            "store": [
              "Store at minus 18 C or colder.",
              "Do not let it thaw and refreeze."
            ],
            "sum": "A heat treated base is stable but no longer holds live cultures."
          }
        ]
      }
    ]
  }
];
