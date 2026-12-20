// The privacy policy text. Each section states what the code does. Change this file in the same
// commit as any change to a form, a stored field, a cookie or a service that receives visitor data.
// tests/privacy.mjs fails when the code uses a service that this text does not name.
// A section has a `title`, then `paragraphs` and/or `items` (a list). {email} is the contact address.
export const privacySections = [
    {
        title: 'Who we are',
        paragraphs: [
            'This is the website of the Nutrition Fellowship for Nepal. The SidArt Foundation runs it.',
            'Write to {email} with any question about this policy or your data.',
        ],
    },
    {
        title: 'You do not need an account',
        paragraphs: [
            'You can read every page without an account. Only people who submit programs to the calendar sign in.',
        ],
    },
    {
        title: 'Messages and join requests',
        paragraphs: [
            'The contact form, the home page message form and the join form send what you type to us.',
        ],
        items: [
            'The contact and message forms ask for your name, email address and message.',
            'The join form also asks for your country and whether you are a student, a professional or an organization.',
            'We use these details to answer you and to consider your request to join.',
            'Web3Forms, a form service, delivers each message to us. Its privacy policy applies to the data it handles.',
        ],
    },
    {
        title: 'Calendar organizers',
        paragraphs: ['An organizer signs in to submit a program. Clerk, a sign-in service, handles the sign-in.'],
        items: [
            'We keep the organizer email address and the program details: title, organization, location, dates, times, description and web address.',
            'We keep the review status of each program, the time of each change, the email address of the reviewer and the reviewer note.',
            'A reviewer must approve a program before it appears on the site.',
            'The site and the calendar feeds show the approved program details only. They never show the organizer email address.',
            'A cancelled program can stay in the calendar feeds, marked as cancelled, so that subscribers see the change.',
            'Clerk sets the cookies that keep an organizer signed in. Its privacy policy applies to the data it handles.',
        ],
    },
    {
        title: 'The chat assistant',
        paragraphs: [
            'When you send a message in the chat assistant, our server sends the conversation to Groq, an AI service. Groq writes the answer.',
            'Our code does not save the conversation. Groq has its own privacy policy for the data it receives.',
            'Do not type personal, health or contact details in the chat.',
        ],
    },
    {
        title: 'Analytics and cookies',
        paragraphs: [
            'We use Google Analytics only if you press Accept in the cookie banner. If you press Decline, nothing loads from Google and no analytics cookie is set.',
            'After you accept, Google Analytics records which pages you open, your device and browser type, your approximate location and the site that sent you. It sets the cookies _ga and _ga_ followed by an identifier.',
            'We turned off Google signals and ad personalization. We use the data only to see which pages visitors read.',
            'You can change your choice at any time with Cookie settings in the page footer. Declining removes the Google Analytics cookies from your browser.',
            'The site asks again after one year.',
        ],
    },
    {
        title: 'What stays in your browser',
        paragraphs: ['The site saves these items in your browser. They never leave your device.'],
        items: [
            'Your language choice and calendar choice (English or Nepali, AD or BS).',
            'Your cookie choice and the time you made it.',
        ],
    },
    {
        title: 'Calendar tools',
        items: [
            'Add to Google Calendar opens Google with the event details in the link, only when you press it. Google handles the data from that point.',
            'The download option gives you a calendar file. The file goes to your device only.',
            'When you subscribe, your calendar app asks our server for the calendar feed on a regular schedule. Our server sees the usual request details, such as your IP address.',
        ],
    },
    {
        title: 'Maps',
        paragraphs: [
            'The country chapter pages show a map. The map tiles come from OpenStreetMap. OpenStreetMap receives your IP address and the tiles you view.',
        ],
    },
    {
        title: 'Hosting',
        paragraphs: [
            'Cloudflare hosts the site and stores the calendar data. Cloudflare sees your IP address and the pages you request, to deliver the site and to keep it secure.',
            'We serve the fonts and images from our own server. We do not load fonts from Google.',
            'The NutriPulse Nepal dashboard reads files you choose in your browser. The site does not upload them.',
        ],
    },
    {
        title: 'Links to other sites',
        paragraphs: [
            'The site links to other sites, for example our social media pages. We do not control them. Read their privacy policies.',
        ],
    },
    {
        title: 'Your rights',
        paragraphs: [
            'You can ask us to show, correct or delete the data we hold about you. You can also withdraw your cookie consent at any time. Write to {email}.',
            'We may ask you to prove who you are before we act on a request. The law where you live, for example the EU GDPR, can give you more rights. You can also complain to your data protection authority.',
        ],
    },
    {
        title: 'Changes to this policy',
        paragraphs: ['We post any change on this page.'],
    },
];
