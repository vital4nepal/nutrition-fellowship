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
        paragraphs: ['You can read every page without an account. The site has no sign-in.'],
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
            'We use Google Analytics only if you press Accept in the cookie banner. If you press Decline, no Google Analytics script loads and no analytics cookie is set.',
            'After you accept, Google Analytics records which pages you open, your device and browser type, your approximate location and the site that sent you. It sets the cookies _ga and _ga_ followed by an identifier.',
            'We turned off Google signals and ad personalization. We use the data only to see which pages visitors read.',
            'You can change your choice at any time with Cookie settings in the page footer. Declining stops Google Analytics and deletes its cookies where your browser allows it.',
            'The site asks again after one year.',
        ],
    },
    {
        title: 'What stays in your browser',
        paragraphs: [
            'The site saves your cookie choice and the time you made it in your browser. They never leave your device. The site saves nothing else.',
        ],
    },
    {
        title: 'Email buttons in the dashboard',
        paragraphs: [
            'The Profile page of the NutriPulse Nepal dashboard has a Contact Authority button. It opens Gmail in a new tab with a prepared message about the region you chose.',
            'The message is addressed to the provincial health office of that region. We took each address from the website of that office.',
            'Google receives the message when the tab opens, whatever your cookie choice. Nothing is sent until you press Send in Gmail. We do not receive a copy.',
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
            'Cloudflare hosts the site. Cloudflare sees your IP address and the pages you request, to deliver the site and to keep it secure.',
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
