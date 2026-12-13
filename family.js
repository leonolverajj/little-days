// Published family starting point. Edits are stored only by the browser.
export const starter = {
  "version": 1,
  "name": "Baby",
  "due": "2027-07-23",
  "birth": "",
  "visits": [
    {
      "id": "jan",
      "date": "2027-01-08",
      "title": "Ultrasound",
      "note": "First of two appointments on the same day. Check the patient portal for the time and where to check in.",
      "reviewed": true,
      "source": "summary"
    },
    {
      "id": "jan-ob",
      "date": "2027-01-08",
      "title": "Prenatal follow-up",
      "note": "The return visit follows the ultrasound. Initial prenatal blood work is planned. Ask which tests are included and how to see the results.",
      "reviewed": true,
      "source": "summary"
    },
    {
      "id": "feb",
      "date": "2027-02-05",
      "title": "16-week prenatal visit",
      "note": "Return appointment listed in the visit summary. Bring any questions about the January results.",
      "reviewed": true,
      "source": "summary"
    }
  ],
  "tasks": [
    {
      "id": "portal",
      "text": "Check the arrival instructions for both January appointments.",
      "done": false
    },
    {
      "id": "cost",
      "text": "Ask about screening coverage and lab costs.",
      "done": false
    },
    {
      "id": "letter",
      "text": "Check whether the school needs a certified translation of the due-date letter.",
      "done": false
    },
    {
      "id": "hospital",
      "text": "Ask when to register at Sibley Memorial Hospital.",
      "done": false
    }
  ],
  "entries": [
    {
      "id": "first",
      "date": "2026-12-08",
      "title": "The first heartbeat",
      "body": "At 7 weeks and 4 days, we got our first look at you. Once the heartbeat was pointed out on the screen, we could see it too. We wanted to keep the pictures in an album.",
      "photo": "./first-look.jpg"
    }
  ],
  "revision": 2
};
