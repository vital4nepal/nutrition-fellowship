// Events with exact dates appear on the calendar grid, homepage upcoming list, and .ics feeds.
// Events with approximate or TBD dates appear in the tentative schedule section on /calendar.
export const scheduledPrograms = [];

export const tentativePrograms = [
    {
        id: 'tentative-2027-05-rome-nutrition-week',
        timeframe: 'Last Week of May 2027',
        title: 'Rome Nutrition Week',
        organization: 'World Food Programme (WFP) and Food and Agriculture Organization (FAO)',
        location: 'Rome, Italy',
        status: 'Open Call',
        description:
            'Organized by WFP and FAO; call for proposals open for thematic sessions.',
    },
    {
        id: 'tentative-2027-12-d4n-conference',
        timeframe: 'First Week of December 2027',
        title: 'Delivering for Nutrition (D4N) Conference',
        organization: 'Delivering for Nutrition partners',
        location: 'Kathmandu, Nepal',
        status: 'TBD',
        description: 'D4N Conference in Kathmandu; exact dates TBD.',
    },
];
