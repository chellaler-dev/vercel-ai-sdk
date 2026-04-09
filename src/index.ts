import "dotenv/config";
import { z } from "zod";
import {
  generateText,
  streamText,
  generateObject,
  streamObject,
  LanguageModel
} from "ai";
import { groq } from '@ai-sdk/groq';

const grokModel = groq ("openai/gpt-oss-20b");

export const ask = async (input: string, model: LanguageModel) => {
  const { text } = await generateText({
    model,
    prompt: input,
    system: "You are a helpful assistant that answers questions truthfully.",
    onFinish({ text, finishReason, usage, response, steps, totalUsage }) {
    // your own logic, e.g. for saving the chat history or recording usage
    console.log(text);
  },
  });

    // Under the hood, this is equivalent to:
    // const { text } = await generateText({
    //   model: groq("openai/gpt-oss-20b"),
    //   messages: [
    //     {
    //       role: "system",
    //       content:
    //         `You are a helpful assistant that answers questions truthfully.`
    //     },
    //     {
    //       role: "user",
    //       content: input,
    //     },
    //   ],

  return text;
};

//await ask( "what is capital of france?", grokModel);

// Structured Outputs
const schema = z.object({
  recipe: z.object({
    name: z
      .string()
      .describe("The title of the recipe"), //optional description. This is especially useful when the property names are not that descriptive.
    ingredients: z
      .array(
        z.object({
          name: z.string(),
          amount: z.string(),
        }),
      )
      .describe(
        "The ingredients needed for the recipe", //optional description
      ),
    steps: z
      .array(z.string())
      .describe("The steps to make the recipe"), //optional description
  }),
});

export const createRecipe = async (input: string, model: LanguageModel) => {
  const { object } = await generateObject({
    model,
    schema,
    prompt: input,
    system:
      `You are helping a user create a recipe. ` +
      `Use British English variants of ingredient names,` +
      `like Coriander over Cilantro.`,
    schemaName: "Recipe", // optional name for the schema
  });

  return object.recipe;
};

// const recipe = await createRecipe(
//   "Create a recipe for a spicy chicken curry with rice.",
//   grokModel
// );

// console.log(recipe);


//  classification
export const classifySentiment = async (
  text: string, model: LanguageModel
) => {
  const { object } = await generateObject({
    model,
    output: "enum",
    enum: ["positive", "negative", "neutral"],
    prompt: text,
    system:
      `Classify the sentiment of the text as either ` +
      `positive, negative, or neutral.`,
    
  });

  return object;
};
const result = await classifySentiment(
  `I'm not sure how I feel`, grokModel
);

console.log(result);


// Extract Structured Data From PDF's
import { readFileSync } from "fs";
export const extractDataFromInvoice = async (
  invoicePath: string, model: LanguageModel
) => {
  const { object } = await generateObject({
    model,
    system:
      `You will receive an invoice. ` +
      `Please extract the data from the invoice.`,
    schema,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "file",
            data: readFileSync(invoicePath),
            mediaType: "application/pdf",
          },
        ],
      },
    ],
  });

  return object;
};

// const result = await extractDataFromInvoice(
//   "./src/invoice.pdf", grokModel
// );
// console.dir(result, { depth: null });
