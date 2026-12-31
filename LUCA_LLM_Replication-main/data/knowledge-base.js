/* ==========================================================
   knowledge-base.js — everything the assistant is allowed to say.

   HOW TO EDIT
   - Each entry has a question (q), other ways people ask it (alt),
     and the answer (a). Only "a" is ever shown to the user.
   - Answers are quoted from the official source named in "src".
     Keep them that way: do not paraphrase program rules.
   - Answer formatting: blank line = new paragraph, "- " = bullet,
     **bold**, `code`, [link text](https://...).
   - After changing questions or answers, open
     tools/build-embeddings.html once and replace
     data/kb-embeddings.js with the file it gives you.
     (The site still works if you skip this; it just takes a few
     seconds longer to warm up on first load.)

   Content last checked against census.gov on 31 December 2026.
   ========================================================== */

(function () {

    "use strict";

    var LUCA_DIR = "https://www2.census.gov/programs-surveys/decennial/2030/program-management/luca/";

    var SOURCES = {
        faq: {
            title: "2030 LUCA FAQs (June 2026)",
            url: LUCA_DIR + "faqs-2030-luca.pdf"
        },
        main: {
            title: "2030 LUCA web page",
            url: "https://www.census.gov/programs-surveys/decennial-census/about/luca.2030.html"
        },
        gloss: {
            title: "LUCA Glossary / Key Terms",
            url: LUCA_DIR + "glossary-2030-luca.pdf"
        },
        frn: {
            title: "Federal Register notice, 17 Feb 2026",
            url: "https://www.federalregister.gov/documents/2026/02/17/2026-03073/agency-information-collection-activities-submission-to-the-office-of-management-and-budget-omb-for"
        },
        act: {
            title: "Census Address List Improvement Act of 1994",
            url: "https://www.census.gov/programs-surveys/decennial-census/about/luca/act-1994.html"
        },
        geo: {
            title: "LUCA Geocoder and Block Count List User Guide",
            url: LUCA_DIR + "luca-geocoder-block-count-list-user-guide.pdf"
        },
        guide: {
            title: "Guide to Comparing Address Counts by Block",
            url: LUCA_DIR + "guide-comparing-address-counts.pdf"
        },
        template: {
            title: "Participant Address List Template",
            url: LUCA_DIR + "participant-address-list-template.xlsx"
        },
        aclf: {
            title: "LUCA Address Count Listing Files",
            url: "https://www.census.gov/geographies/reference-files/time-series/geo/luca.html"
        },
        tech: {
            title: "LUCA ACLF technical documentation",
            url: "https://www.census.gov/programs-surveys/geography/technical-documentation/complete-technical-documentation/luca.html"
        },
        webinar: {
            title: "2030 LUCA Training Webinar (June 2026)",
            url: "https://www.census.gov/data/academy/webinars/2026/2030-luca-training.html"
        },
        script: {
            title: "Getting Ready for 2030 LUCA (presentation script)",
            url: LUCA_DIR + "getting-ready-2030-luca-script.pdf"
        }
    };

    var LQ_DEFS = "https://www2.census.gov/programs-surveys/decennial/2030/program-management/living-quarters-definitions/2030-census-living-quarters-definitions.pdf";
    var ACLF_CURRENT = "https://www.census.gov/geographies/reference-files/time-series/geo/addcountlisting.html";
    var ACLF_VIEWER = "https://mtgis-portal.geo.census.gov/arcgis/apps/experiencebuilder/experience/?id=43436c8551524a90a80613618eb3779c";
    var GEOCODER = "https://geocoding.geo.census.gov/geocoder/";
    var SHAPEFILES = "https://www.census.gov/geographies/mapping-files/time-series/geo/partnership.html";

    var SECTIONS = [
        { id: "about", title: "About LUCA" },
        { id: "dates", title: "Dates and deadlines" },
        { id: "joining", title: "Eligibility, registration and roles" },
        { id: "process", title: "How the review works" },
        { id: "tools", title: "Tools" },
        { id: "list", title: "Building your address list" },
        { id: "counts", title: "Comparing counts and geocoding" },
        { id: "privacy", title: "Confidentiality and closeout" },
        { id: "planning", title: "Planning and resources" },
        { id: "terms", title: "Key terms" }
    ];

    /* ------------------------------------------------------
       ENTRIES
       ------------------------------------------------------ */

    var ENTRIES = [

        /* ============ The 14 official FAQs ============ */

        {
            id: "faq-1", section: "about",
            q: "What is 2030 LUCA?",
            alt: [
                "What is LUCA?",
                "What does LUCA stand for?",
                "What is the purpose of the LUCA program?",
                "Explain the Local Update of Census Addresses",
                "What can governments do in LUCA?",
                "Tell me about LUCA",
                "Can we add or delete addresses on the census list?",
                "Give me an overview of the program",
                "Summarize LUCA in a few sentences",
                "What is this program about?"
            ],
            a: "LUCA is an opportunity for governments to review the addresses that the Census Bureau will include in the Decennial Census of Population and Housing. It starts with a review of the Address Count Listing File by tabulation block and comparing the totals to the government’s address list to determine if there are discrepancies. Governments may find the address count meets expectations and no further review may be necessary.\n\n" +
               "Governments who agree to protect the confidentiality of the Census Address List can receive the addresses for their jurisdiction and have the option to:\n" +
               "- Add missing addresses.\n" +
               "- Delete addresses that do not exist.\n" +
               "- Update the geographic location of addresses.\n" +
               "- Modify the type of living quarters.\n\n" +
               "Governments who provide suggestions will receive feedback on their submission and will have the option to appeal the results to the Office of Management and Budget (OMB).",
            src: [{ s: "faq", ref: "Question 1" }]
        },

        {
            id: "faq-2", section: "joining",
            q: "Who can participate in LUCA?",
            alt: [
                "Who is eligible to participate in LUCA?",
                "Is my city eligible?",
                "Can a county take part?",
                "Can tribal governments participate?",
                "Which governments can join LUCA?",
                "Can a township or a municipio participate?",
                "Who gets the invitation?",
                "Can a school district, nonprofit or private company participate?",
                "Is Puerto Rico included?",
                "Are states invited or only local governments?"
            ],
            a: "Eligible governments include:\n" +
               "- Federally recognized Tribal Nations with a reservation and/or off-reservation trust lands.\n" +
               "- States.\n" +
               "- Counties.\n" +
               "- Cities (incorporated places).\n" +
               "- Townships (minor civil divisions).\n" +
               "- Municipios (for Puerto Rico).\n\n" +
               "Tribal Leaders or Highest elected/appointed officials from active, functioning, legal governments will receive the invitation and can designate a single individual as the LUCA Liaison and have the option to identify any number of LUCA Reviewer(s) for their jurisdiction.",
            src: [{ s: "faq", ref: "Question 2" }]
        },

        {
            id: "faq-3", section: "planning",
            q: "What can I do now to prepare for 2030 LUCA?",
            alt: [
                "How do I get ready for LUCA?",
                "How should we prepare?",
                "What should my government be doing right now?",
                "Steps to get started before LUCA begins",
                "Where do I begin?",
                "What should we do while we wait for LUCA to open?",
                "How can we get a head start?"
            ],
            a: "- **READ** information on the [2030 LUCA Webpage](" + SOURCES.main.url + "). See what’s new for 2030 LUCA and review available resources.\n" +
               "- **PREPARE** an Address List. Many governments maintain address lists. If not, consider starting to identify residential living quarters. Consider publicly sharing parcel data and providing address information to the National Address Database (NAD).\n" +
               "- **REVIEW** Current Census Address Count Listing Files. The Census address counts are updated twice a year. See the [Guide to Comparing Address Counts by Block](" + SOURCES.guide.url + ") or the [LUCA Geocoder and Block Count List User Guide](" + SOURCES.geo.url + ").\n" +
               "- **PLAN** how to participate in LUCA with a data-driven, coverage-based approach. Consider if Census address counts meet expectations, if community-based organizations could identify any gaps, or if additional resources are needed or are available to help.",
            src: [{ s: "faq", ref: "Question 3" }]
        },

        {
            id: "faq-4", section: "counts",
            q: "How accurate is the Address Count Listing File?",
            alt: [
                "How accurate is the Census Block Count List?",
                "Can I trust the census address counts?",
                "Are the block counts reliable?",
                "How good is the Census Bureau's address data?"
            ],
            a: "The published Address Count Listing Files represent the most accurate data the Census Bureau has available at the time of release. However, local knowledge and verification are valuable for identifying potential discrepancies.",
            src: [{ s: "faq", ref: "Question 4" }]
        },

        {
            id: "faq-5", section: "list",
            q: "What types of addresses or units should I include in my government’s address list?",
            alt: [
                "Which addresses should be on my list?",
                "Do I include businesses or commercial buildings?",
                "What counts as living quarters?",
                "Should nonresidential structures be included?",
                "What kinds of places belong in the address list?",
                "Do stores, offices and warehouses go on the list?",
                "Should shops, parking garages or other commercial buildings be listed?"
            ],
            a: "Access the Baseline 2030 Census Living Quarters Definitions and Code Lists here: [Baseline 2030 Census Living Quarters Definitions and Code Lists](" + LQ_DEFS + ").\n\n" +
               "Please include places where people live or could live in your government address list. Do not include nonresidential structures.\n\n" +
               "Living Quarters include the following types of structures:\n" +
               "- **Housing Units** - A housing unit (HU) is a private residence for a person or small group of people (such as a family or group of roommates). Each housing unit must have a separate entrance that provides direct access to the outdoors or to a common space within a building (such as a hall, lobby, or stairwell) without having to pass through the living quarters of any other people.\n" +
               "- **Group Quarters** - A group quarters (GQ) is a place that is designed to house a (usually large) group of people who typically are nonrelatives and have similar objectives, needs, or restrictions. These places provide care or services for the occupants (such as supervision, health care, or other types of assistance) and/or have certain communal facilities that are shared by the occupants (such as communal bathrooms or kitchens).\n" +
               "- **Transitory Location** - A transitory location (TL) is a place where people are unlikely to live year-round because of the transitory/temporary nature of the living quarters at the location. Generally, people living or staying at a transitory location either pay fees to stay there, or they work there temporarily.\n\n" +
               "For housing units, each individual apartment or unit in a multi-unit structure must be listed as an individual record. Group quarters and transitory locations only require one record for their facility. This aligns your data structure with Census expectations.",
            src: [{ s: "faq", ref: "Question 5" }]
        },

        {
            id: "faq-6", section: "list",
            q: "How should my address list be structured?",
            alt: [
                "What file format does the address list need to be in?",
                "Can I submit a CSV or Excel file?",
                "Is there a template for the address list?",
                "What is a pipe delimited file?",
                "How do I format my addresses?",
                "What layout should my address file use?"
            ],
            a: "- The [Participant Address List Template](" + SOURCES.template.url + ") demonstrates how to organize address information when developing an address list. This format is necessary for using the Census Geocoder and is also recommended in preparing for LUCA.\n" +
               "- The address list must be a pipe delimited (.psv) file or a pipe delimited text (.txt) file.\n\n" +
               "Refer to the tabs on the Participant Address List Template to ensure your address list meets the requirements for various types of addresses. Use any local administrative sources available. Your address list will help you identify whether your counts differ from the Census counts at the block level. This template can assist in developing the address count listing file for your government.",
            src: [{ s: "faq", ref: "Question 6" }]
        },

        {
            id: "faq-7", section: "counts",
            q: "How do I ensure I’m comparing the correct geographic areas?",
            alt: [
                "How do I match my addresses to census blocks?",
                "Which block boundaries should I use?",
                "How do I know I am using the right census blocks?",
                "Where can I get block shapefiles?",
                "What identifier do I use to compare counts?",
                "Is there a map viewer for the block counts?"
            ],
            a: "All comparisons should be done within Census blocks, using the `BLOCK_GEOID` as the common identifier. Participants can use:\n" +
               "- The `BLOCK_GEOID` provided in the [Current Address Count Listing Files](" + ACLF_CURRENT + "). Note that these files are updated twice a year.\n" +
               "- The Address Count Listing Files Viewer: [Current Census Address Count Listing Files Viewer](" + ACLF_VIEWER + ").\n" +
               "- Census published shapefiles with updated block boundaries, located at: [Partnership Shapefiles](" + SHAPEFILES + ").\n" +
               "- The Census Geocoder tool that generates counts based on the current `BLOCK_GEOID`. This is located in the LUCA tab of the Geocoder as the \"Batch LUCA Block Count List\" (also referred to as the Address Count Listing File) at: [Census Geocoder](" + GEOCODER + "). This tool creates an address count listing file based on participant data.\n" +
               "- Use these resources to create block level counts from local data. These custom counts are then compared directly to the Census published data. These resources ensure the boundaries you’re using are current and consistent with Census definitions.",
            src: [{ s: "faq", ref: "Question 7" }]
        },

        {
            id: "faq-8", section: "counts",
            q: "I tried to run my address list through the Census Geocoder, but nothing is being geocoded. What should I check?",
            alt: [
                "The geocoder is not working",
                "Why are my addresses not geocoding?",
                "My records are not getting a BLOCK_GEOID",
                "How does the LUCA Geocoder match addresses?",
                "Geocoder returns no matches",
                "What order should latitude and longitude be in?",
                "Troubleshooting the geocoder"
            ],
            a: "The LUCA Geocoder is a module within the Census Geocoder. It follows a specific order when attempting to geocode addresses:\n" +
               "- The LUCA Geocoder first checks for latitude/longitude coordinates. The Census Bureau strongly recommends using latitude/longitude coordinates to geocode your address list as this will return the `BLOCK_GEOID` for that specific location. The Geocoder will use these first to assign a `BLOCK_GEOID`.\n" +
               "- If no latitude/longitude coordinates are present, it relies on the ZIP Code and the street address. The ZIP Code must be accurate for the tool to locate the correct area and attempt a match. This type of address matching through the LUCA Geocoder uses address ranges associated to the street to provide estimated latitude/longitude coordinates.\n\n" +
               "If your records are not receiving a geocode:\n" +
               "- Note that geocoding is available for many city-style addresses. Geocoding services will not be available for location descriptions or other types of addresses if latitude/longitude coordinates are not provided.\n" +
               "- Verify that your latitude/longitude coordinates are valid and correctly formatted (latitude first, then longitude), if you are using them. The longitude coordinate always begins with a dash (-).\n" +
               "- If you are not using latitude/longitude coordinates, confirm that your ZIP Codes are correct. You may verify ZIP Codes using the U.S. Postal Service ZIP Code Lookup tool.\n\n" +
               "Once these fields are accurate, rerun the geocoding process and the tool should be able to generate `BLOCK_GEOID`s for your addresses.",
            src: [{ s: "faq", ref: "Question 8" }]
        },

        {
            id: "faq-9", section: "list",
            q: "How should I represent multi-unit buildings in my government’s address list?",
            alt: [
                "How do I list apartments?",
                "Does an apartment building count as one address?",
                "How do I handle condos and duplexes?",
                "Do I list every unit in an apartment complex separately?",
                "What coordinates do units in the same building get?"
            ],
            a: "Include each individual residential apartment or housing unit separately. Do not count a multi-unit building as a single address unless it contains only one housing unit or if it is a group quarters. This helps ensure your totals correctly align with Census block level counts.\n\n" +
               "Each unit in a single structure should have the same latitude/longitude coordinates.",
            src: [{ s: "faq", ref: "Question 9" }]
        },

        {
            id: "faq-10", section: "counts",
            q: "Why would there be differences between the number of addresses a government has and the number of addresses on the Census Address List?",
            alt: [
                "Why don't my counts match the census counts?",
                "Our address count is higher than the Census Bureau's",
                "Why is the census count different from ours?",
                "What causes discrepancies in address counts?",
                "The numbers do not line up",
                "The Census Bureau shows fewer homes than our records do"
            ],
            a: "Differences in definitions or how an address is represented may contribute to a difference in counts.\n" +
               "- Check to ensure only residential addresses are included in government counts.\n" +
               "- For housing units, each unit in a multi-unit building should be included. For group quarters, individual rooms are not included.\n" +
               "- Sometimes housing units do not appear on the standard set of sources used for Census address updating operations, such as the U.S. Postal Service Delivery Sequence File (DSF), local address files, or parcel files. If you believe addresses are missing from the Census Address List, 2030 LUCA is an opportunity to submit them.",
            src: [{ s: "faq", ref: "Question 10" }]
        },

        {
            id: "faq-11", section: "planning",
            q: "We reviewed our Address Count Listing File and identified areas that need to be updated, but we do not have the resources or time to participate. How can we be involved?",
            alt: [
                "We don't have the staff to do LUCA",
                "Our town is too small to participate, what can we do?",
                "Can the county or state do LUCA for us?",
                "Can governments work together on LUCA?",
                "We have no GIS staff or budget",
                "Who can help us with our LUCA review?",
                "Can a state or county participate on behalf of a smaller government?",
                "Could a bigger government do the review for us?",
                "We are short on people, where can we get help?"
            ],
            a: "- Local governments are encouraged to collaborate with larger governments, such as a county or state, and may not need to register separately for LUCA. The larger government would register and identify a LUCA Liaison and could add others as LUCA Reviewers.\n" +
               "- The Census Bureau encourages governments to collaborate on their LUCA review and submission process. A coordinated approach with overlapping governments reduces duplicative efforts. By combining resources and minimizing overlapping efforts, significant cost savings can be achieved.\n" +
               "- Governments who may need additional assistance should explore other available resources for support, such as county agencies, state offices, state data centers, or regional planning organizations. For example, if a state has a mechanism to collect, consolidate, and standardize address lists from overlapping governments, then the state could serve as the primary LUCA participant.",
            src: [{ s: "faq", ref: "Question 11" }]
        },

        {
            id: "faq-12", section: "dates",
            q: "Can governments report discrepancies now, before 2030 LUCA begins?",
            alt: [
                "Can I send address updates today?",
                "Can we submit corrections early?",
                "When are LUCA submissions accepted?",
                "We found missing addresses, can we tell the Census Bureau now?",
                "Are updates accepted during LUCA Prep?",
                "What is the SAID program?",
                "Can we report new construction or a new subdivision before LUCA opens?"
            ],
            a: "LUCA Submissions are only accepted during the LUCA Review phase, which is from October 2027 through March 2028. The Census Bureau will NOT accept any updates to the Census Address List during LUCA Prep.\n\n" +
               "The Census Bureau uses a combination of proven methods and sources, cutting-edge continuous change detection, and the full array of Geographic Information System (GIS) tools and expertise to maintain the coverage and accuracy of the Census Address List. There may be some lag in reflecting new growth in the Census Address Count Listing Files. If there are concerns about the address coverage, please contact Geography Division at [geo.address.updates@census.gov](mailto:geo.address.updates@census.gov) to determine if local source files could be provided to support address maintenance activities.\n\n" +
               "The Spatial, Address, and Imagery Data Program (SAID) is evaluating coverage and sources available and is conducting selected outreach to local governments to acquire sources for update.",
            src: [{ s: "faq", ref: "Question 12" }]
        },

        {
            id: "faq-13", section: "planning",
            q: "What if our community participated in a previous LUCA cycle – do we need to participate again?",
            alt: [
                "We did LUCA in 2020, do we have to do it again?",
                "Is it worth participating again?",
                "We already took part last time",
                "What kinds of housing might be missing from the census list?",
                "We participated last decade, can we skip this one?"
            ],
            a: "Much can change between LUCA cycles. Participating in LUCA provides an opportunity for local governments to identify living quarters missing from the Census Address List. Missing living quarters can include housing units built since the 2020 Census, housing units not visible from the street, apartment units in larger structures, or other reasons. Consider conducting an address review if you can add value to the Census Address List.",
            src: [{ s: "faq", ref: "Question 13" }]
        },

        {
            id: "faq-14", section: "planning",
            q: "Why should I start early?",
            alt: [
                "LUCA doesn't start until 2027, why bother now?",
                "Is it too early to start working on LUCA?",
                "What is the benefit of preparing ahead of time?",
                "2027 is far away, why worry about it now?"
            ],
            a: "Although LUCA officially begins in 2027, local governments can lay essential groundwork now to ensure they are ready to participate fully when the time comes. That includes assessing your local GIS and data capacity, understanding which neighborhoods might need to be added or corrected in the Census Address List, and how governments may collaborate on their LUCA review and submission process. These early actions will make your actual LUCA review much more efficient and accurate.",
            src: [{ s: "faq", ref: "Question 14" }]
        },

        /* ============ Focused excerpts from the FAQ ============ */

        {
            id: "hu", section: "terms",
            q: "What is a housing unit?",
            alt: ["Define housing unit", "What does HU mean?", "Does a house or apartment count as a housing unit?"],
            a: "A housing unit (HU) is a private residence for a person or small group of people (such as a family or group of roommates). Each housing unit must have a separate entrance that provides direct access to the outdoors or to a common space within a building (such as a hall, lobby, or stairwell) without having to pass through the living quarters of any other people.\n\n" +
               "For housing units, each individual apartment or unit in a multi-unit structure must be listed as an individual record.",
            src: [{ s: "faq", ref: "Question 5" }]
        },

        {
            id: "gq", section: "terms",
            q: "What are group quarters?",
            alt: [
                "Define group quarters",
                "What does GQ mean?",
                "How do I list dorms, nursing homes, prisons or shelters?",
                "Do I list each room in a dormitory or nursing home?",
                "Are college dormitories included?"
            ],
            a: "A group quarters (GQ) is a place that is designed to house a (usually large) group of people who typically are nonrelatives and have similar objectives, needs, or restrictions. These places provide care or services for the occupants (such as supervision, health care, or other types of assistance) and/or have certain communal facilities that are shared by the occupants (such as communal bathrooms or kitchens).\n\n" +
               "Group quarters and transitory locations only require one record for their facility. For group quarters, individual rooms are not included.",
            src: [{ s: "faq", ref: "Questions 5 and 10" }]
        },

        {
            id: "tl", section: "terms",
            q: "What is a transitory location?",
            alt: [
                "Define transitory location",
                "What does TL mean?",
                "How do I list campgrounds, RV parks, marinas or hotels?",
                "Are motels and campgrounds included?"
            ],
            a: "A transitory location (TL) is a place where people are unlikely to live year-round because of the transitory/temporary nature of the living quarters at the location. Generally, people living or staying at a transitory location either pay fees to stay there, or they work there temporarily.\n\n" +
               "Group quarters and transitory locations only require one record for their facility.",
            src: [{ s: "faq", ref: "Question 5" }]
        },

        /* ============ About the program ============ */

        {
            id: "required", section: "about",
            q: "Is participating in LUCA required?",
            alt: [
                "Do we have to participate?",
                "Is LUCA mandatory?",
                "Is LUCA voluntary?",
                "What if our counts already match, do we still need to do LUCA?",
                "Can we skip LUCA?",
                "Is participation optional?",
                "Do we have to take part?",
                "Are we obligated to do this?"
            ],
            a: "Participation in LUCA is not required. The Federal Register notice states: \"Participation in the LUCA program is voluntary.\"\n\n" +
               "A LUCA review starts with governments reviewing their Address Count Listing File (also referred to as block count list) by tabulation block and comparing the totals to their own address list to determine if any discrepancies exist. Governments may find the address count meets expectations and no further review may be necessary.",
            src: [{ s: "main", ref: "About" }, { s: "frn" }]
        },

        {
            id: "why", section: "about",
            q: "Why should my government participate in LUCA?",
            alt: [
                "What are the benefits of LUCA?",
                "Why does LUCA matter?",
                "How does LUCA affect federal funding?",
                "What do we get out of participating?",
                "Why is an accurate address list important?",
                "What's in it for my community?",
                "Is it worth our time?",
                "Why does this matter for a small community?"
            ],
            a: "The 2030 LUCA page gives three reasons to participate:\n" +
               "- Support work to keep our address list updated.\n" +
               "- Support a complete and accurate census count.\n" +
               "- Impact access to federal funding.\n\n" +
               "LUCA is an opportunity to provide input that helps ensure a complete and accurate address list for your jurisdiction, which is an important step towards ensuring everyone is counted in the 2030 Census.\n\n" +
               "The Census Bureau estimates that trillions of dollars in federal funding have been distributed annually to tribal governments, states, communities, and other recipients using Census Bureau data in whole or in part. This includes data from the decennial census. Programs include health care, nutrition, highways, housing, school lunches, childcare and more.",
            src: [{ s: "main", ref: "Why participate" }]
        },

        {
            id: "whats-new", section: "about",
            q: "What is new for 2030 LUCA compared with 2020?",
            alt: [
                "How is 2030 LUCA different from 2020 LUCA?",
                "What changed since last time?",
                "What improvements were made for 2030?",
                "Is the review period longer this time?"
            ],
            a: "- Governments can access the LUCA Address Count Listing Files before LUCA starts.\n" +
               "- LUCA participation will be digital only. There will be no paper materials for 2030 LUCA in an effort to reduce paper and costs while improving accuracy and communications. Access to materials will be web-based only.\n" +
               "- Improved tools will be available to help governments participate in LUCA. This includes introducing an address matching service, web-based tools that eliminate the need for the download of software, and a secure portal to facilitate communication and registration.\n" +
               "- Governments will have more time to submit changes to the Census Address List. We have extended the review period’s duration from four months in 2020 LUCA to up to six months in 2030 LUCA.\n" +
               "- We emphasize using a coverage-based and data-driven review approach. A coverage-based review will focus on determining if the Census Address List has the correct number of addresses, and if those addresses are in the correct location. A data-driven approach will enable governments to take a consistent, systematic approach to reviewing their addresses and providing updates.",
            src: [{ s: "main", ref: "What’s new" }]
        },

        {
            id: "paper", section: "tools",
            q: "Will paper materials be available for 2030 LUCA?",
            alt: [
                "Can we participate on paper?",
                "Can I get paper maps or a printed address list?",
                "Is LUCA online only?",
                "We have limited computer capability"
            ],
            a: "LUCA participation will be digital only. There will be no paper materials for 2030 LUCA in an effort to reduce paper and costs while improving accuracy and communications. Access to materials will be web-based only.\n\n" +
               "The Federal Register notice adds: \"Participants that have limited digital capability are encouraged to collaborate with larger governments that may have additional resources to prepare digital submissions.\"",
            src: [{ s: "main", ref: "What’s new" }, { s: "frn" }]
        },

        {
            id: "legal", section: "about",
            q: "What law authorizes LUCA?",
            alt: [
                "What is the legal basis for LUCA?",
                "What is Public Law 103-430?",
                "What is the Census Address List Improvement Act?",
                "Which act of Congress set this up?",
                "Who created the LUCA program?",
                "When was LUCA established?"
            ],
            a: "Local Update of Census Addresses (LUCA) is a partnership program established by Congress through the enactment of Public Law 103-430 (The Census Address List Improvement Act of 1994).\n\n" +
               "The Census Address List Improvement Act of 1994 (Public Law 103-430), approved on October 31, 1994, changed the Census Bureau’s decennial census address list development procedures. The Act expanded the methods the Census Bureau could use to exchange information with tribal, state, and local governments in order to support its overall residential address list development and improvement efforts.\n\n" +
               "The Act authorized the Census Bureau to share residential individual addresses with officials of tribal, state, and local governments who agreed to pledges and conditions of confidentiality. The Federal Register notice gives the legal authority as Title 13 U.S.C. 16.",
            src: [{ s: "act" }, { s: "main", ref: "About" }, { s: "frn" }]
        },

        {
            id: "maintain", section: "about",
            q: "How does the Census Bureau keep its address list up to date?",
            alt: [
                "Where does the Census Address List come from?",
                "How is the census address list maintained?",
                "Does the Census Bureau use Postal Service data?",
                "Does the Census Bureau use imagery or parcel data?"
            ],
            a: "The 2030 LUCA page lists these methods:\n" +
               "- Updating the Census Address List with United States Postal Service address files.\n" +
               "- Using automated change detection with imagery at moderate and high-resolution to identify change areas for further research.\n" +
               "- Comparing identified areas of change to parcel data and building footprints.\n" +
               "- Applying data science practices to automate and improve accuracy of address updates.\n" +
               "- Using in-office research and updates to supplement automated processes.",
            src: [{ s: "main", ref: "Why participate" }]
        },

        /* ============ Dates ============ */

        {
            id: "dates", section: "dates",
            q: "What are the key dates for 2030 LUCA?",
            alt: [
                "When does LUCA start?",
                "What is the LUCA schedule?",
                "What is the timeline?",
                "When is LUCA Prep?",
                "When is the LUCA Review phase?",
                "What are the phases of LUCA?",
                "When does LUCA end?",
                "When does everything happen?",
                "When is LUCA taking place?",
                "What month does the review begin?",
                "When does the review open and close?"
            ],
            a: "Starting now, governments can choose to begin preparing for LUCA.\n\n" +
               "- **May 2027 - August 2027: LUCA Invitation, Training, and Preparation to Participate in LUCA.** Governments receive materials about LUCA, are invited to set up accounts, and register. Governments conduct block level address count comparisons and have option to practice an address level review. Submissions will not be accepted at this time, but there will be opportunities for training and hands-on practice.\n" +
               "- **October 2027 - March 2028: LUCA Review.** Continued opportunity to learn about LUCA, set up accounts, and register. Governments conduct a block level address count review and can review the Census Address List and submit suggestions to add, delete, or update the geographic location of residential addresses.\n" +
               "- **March 2029: Receive Feedback on LUCA Submissions and Option to Submit Appeals.** Governments receive address-level feedback on how their submissions are incorporated into the Census Address List. Governments must submit any appeals within 60 calendar days of receiving feedback to the Office of Management and Budget (OMB).\n" +
               "- **September 2029: Closeout.** The closeout phase marks the end of governments’ access to confidential LUCA materials.\n\n" +
               "There will be a firm deadline of March 31, 2028, for LUCA submissions.",
            src: [{ s: "main", ref: "Important dates" }]
        },

        {
            id: "deadline", section: "dates",
            q: "What is the deadline for LUCA submissions?",
            alt: [
                "When is the submission due?",
                "What is the last day to submit?",
                "By when do I need to register?",
                "When is the cutoff?",
                "Is the deadline the same for everyone?",
                "How long is the review period?"
            ],
            a: "There will be a firm deadline of **March 31, 2028**, for LUCA submissions so that the Census Bureau has time to process submissions and ensure all eligible addresses are included in the 2030 Census. All participants submitting LUCA updates to the Census Bureau will share the same submission deadline of March 31, 2028.\n\n" +
               "- It is recommended that the registration process be started by February 4, 2028.\n" +
               "- It is recommended that all forms needed to conduct an Address Review be completed no later than February 18, 2028, to allow participants time to complete their Address Review and provide submissions.\n\n" +
               "LUCA Submissions will be accepted during the LUCA Review phase (October 2027 – March 2028).",
            src: [{ s: "main", ref: "Important dates" }]
        },

        {
            id: "invitation", section: "dates",
            q: "When and how will governments be invited to LUCA?",
            alt: [
                "When will we get the invitation?",
                "Who receives the LUCA invitation email?",
                "How will we be notified?",
                "Will the invitation come by mail or email?",
                "We haven't received an invitation",
                "How will we find out when LUCA begins?",
                "How do we hear that it is time to start?"
            ],
            a: "In May 2027, the Census Bureau will send Tribal Leaders and Highest Elected/Appointed Officials an email invitation to participate in LUCA. Copies of the invitation will be sent to 2020 LUCA contacts and key stakeholders for awareness and possible assistance in reaching appropriate contacts. The Census Bureau will email governments a second invitation in October 2027 at the start of LUCA Review.\n\n" +
               "Invitation emails will direct LUCA participants to the Census Bureau’s Geography Division Partner Portal (GDPP) and the LUCA webpage for more information on how to get started.",
            src: [{ s: "main", ref: "What to expect" }]
        },

        {
            id: "bas", section: "dates",
            q: "How does the Boundary and Annexation Survey (BAS) relate to LUCA?",
            alt: [
                "Do our boundary updates affect LUCA?",
                "When are BAS updates due for LUCA?",
                "What boundaries will LUCA use?",
                "We annexed land recently"
            ],
            a: "Invitations for the 2027 BAS will be sent out to valid local, state, and tribal governments in January 2027. Boundary updates received by March 1, 2027, will be used for 2030 LUCA Review.",
            src: [{ s: "main", ref: "How to prepare" }]
        },

        /* ============ Registration and roles ============ */

        {
            id: "register", section: "joining",
            q: "How do I register for LUCA?",
            alt: [
                "How do we sign up?",
                "How do I enroll in LUCA?",
                "Where do I create an account?",
                "What is the registration process?",
                "Do I need to register to see the block counts?",
                "What forms do we need to complete?"
            ],
            a: "The first step to register for LUCA is to create an account for the GDPP (Geography Division Partner Portal). A unique email address will be needed for each LUCA reviewer, and there will be several steps to complete registration. The GDPP is the only way that partners can register for LUCA and delegate others to have access to LUCA information.\n\n" +
               "Tribal Leaders and Highest Elected/Appointed Officials will be invited to identify a LUCA Liaison to be a central point of contact for LUCA for their jurisdiction. Multiple LUCA Reviewers can also be identified. Invitations will be sent at the beginning of May 2027.\n\n" +
               "According to the Federal Register notice, governments may review the LUCA Address Count Listing File without registering for LUCA. If a government elects to conduct a full LUCA Review of the Census Address List, it must register a LUCA liaison and any reviewers and sign a confidentiality agreement.",
            src: [{ s: "main", ref: "What to expect" }, { s: "gloss" }, { s: "frn" }]
        },

        {
            id: "who-represents", section: "joining",
            q: "Who can represent our government in LUCA?",
            alt: [
                "Can a contractor or consultant do our LUCA review?",
                "Does the LUCA Liaison have to be a government employee?",
                "Can a university, intern or regional planning agency help?",
                "Who should we pick as liaison?",
                "How many reviewers can we have?"
            ],
            a: "Highest elected/appointed officials from active, functioning, legal governments can designate the person who will represent their jurisdiction. This may include direct employees, interns, contractors, or members of community-based organizations or colleges/universities.\n\n" +
               "The LUCA Liaison is often a person in the area most knowledgeable about the address inventory for the government or a designated liaison for all Census interactions. The LUCA Liaison does not need to be a direct employee of the government. Multiple LUCA Reviewers can also be identified.",
            src: [{ s: "main", ref: "About" }, { s: "gloss" }]
        },

        {
            id: "funding", section: "planning",
            q: "Does the Census Bureau provide funding for LUCA?",
            alt: [
                "Is there money or a grant to help us participate?",
                "Will we be paid or reimbursed?",
                "How much does LUCA cost?",
                "Is the software free?",
                "Does the Census Bureau pay governments to participate?"
            ],
            a: "Funding is not available from the Census Bureau but may be available from other sources. If your government lacks time or resources, the 2030 LUCA page suggests: \"Consider collaborations with your county, state, state data center, or regional planning agency.\"\n\n" +
               "The glossary describes GUPS Web as a free web-based Geographic Information System (GIS), and the LUCA Wizard as a free online application.",
            src: [{ s: "main", ref: "How to prepare" }, { s: "gloss" }]
        },

        {
            id: "burden", section: "planning",
            q: "How much time does a LUCA review take?",
            alt: [
                "How many hours will LUCA take us?",
                "How much work is LUCA?",
                "What is the time commitment?",
                "How big an effort is this for a small town?",
                "How many hours should we plan for?",
                "How long will the review take us?"
            ],
            a: "The Census Bureau’s Federal Register notice estimates \"17.9 hours on average; will vary by population size of government.\" Its estimates by size of government are:\n" +
               "- Fewer than 6,000 addresses: 13.5 hours.\n" +
               "- 6,001 to 500,000 addresses: 33.8 hours.\n" +
               "- 500,001 to 1,000,000 addresses: 135.3 hours.\n" +
               "- More than 1,000,000 addresses: 568.6 hours.\n\n" +
               "The notice says the 17.9-hour average is a reduction from the 21 average hours in the previous decade.",
            src: [{ s: "frn" }]
        },

        /* ============ Process ============ */

        {
            id: "steps", section: "process",
            q: "How does a LUCA review work, step by step?",
            alt: [
                "What is the LUCA process?",
                "What are the steps in LUCA?",
                "What happens after we register?",
                "Walk me through LUCA",
                "What is the difference between Block Review and Address Review?"
            ],
            a: "- **Block Review.** Both LUCA Prep and LUCA Review start with a Block Review to determine if overall and localized address counts meet expectations. In many cases this will be done by comparing census address counts by block to expected block totals from government address lists. Tools to support this process are available now.\n" +
               "- **LUCA Response.** Governments should respond to indicate their participation in both the LUCA Prep and LUCA Review phases. A LUCA response lets the Census Bureau know if the government conducted LUCA research and if the block counts reviewed in Block Review met expectations, if the government is requesting an Address Review, or if the government is not participating in LUCA Review for other reasons.\n" +
               "- **Address Review.** Governments that indicate that it would be beneficial to review the Census Address List in their LUCA Response, will have the opportunity to conduct Address Review within their jurisdiction. Authorized participants will be able to review the Census Address List, and provide suggested adds, deletes, updates to geographic coordinates, or modifications to the type of living quarters.\n" +
               "- **LUCA Submission.** LUCA Submissions will be accepted during the LUCA Review phase (October 2027 – March 2028). Participants will need to complete quality checks to ensure minimum criteria prior to the final LUCA Submission.",
            src: [{ s: "main", ref: "What to expect" }]
        },

        {
            id: "submission", section: "process",
            q: "How do I send my LUCA submission, and can I submit more than once?",
            alt: [
                "How do we submit our address updates?",
                "Can I send multiple submissions?",
                "Can I revise my submission after sending it?",
                "What does a LUCA submission include?",
                "Where do I upload my changes?",
                "Can we submit road or street updates?"
            ],
            a: "The LUCA Submission includes suggested adds, deletes, updates to geographic coordinates, or modifications to the type of living quarters.\n\n" +
               "- Participants will need to complete quality checks to ensure minimum criteria prior to the final LUCA Submission.\n" +
               "- Please ensure submissions are complete, as **only one LUCA Submission will be accepted**.\n" +
               "- Participants can submit LUCA updates directly via the GUPS Web software or by following the instructions provided if using Digital Download.\n" +
               "- All participants submitting LUCA updates to the Census Bureau will share the same submission deadline of March 31, 2028.\n\n" +
               "The glossary notes that during LUCA Review governments may also suggest the addition or deletion of road features.",
            src: [{ s: "main", ref: "What to expect" }, { s: "gloss" }]
        },

        {
            id: "prep-practice", section: "process",
            q: "What happens during LUCA Prep, and why are submissions not accepted then?",
            alt: [
                "What is LUCA Prep for?",
                "Can we practice before the real review?",
                "Is there hands-on training with the tools?",
                "Will the address list change between Prep and Review?"
            ],
            a: "LUCA Preparation or \"LUCA Prep\" occurs between May 2027 and August 2027 and provides all eligible governments with the option to learn about LUCA, gather support materials in preparation for LUCA Review, and register for LUCA. Additionally, LUCA Prep offers governments opportunities for training and hands-on practice with the LUCA tools. Address materials will be available for practice through August 2027.\n\n" +
               "The Federal Register notice explains: \"Submissions are not accepted during LUCA Prep, as this phase is intended for preparation purposes only, and participants will receive a more current version of the Census Address List during the Review phase.\"\n\n" +
               "The Census Address List available in LUCA Review will reflect any updates made to the Census Bureau’s address inventory since LUCA Prep materials were created.",
            src: [{ s: "gloss" }, { s: "main", ref: "What to expect" }, { s: "frn" }]
        },

        {
            id: "feedback", section: "process",
            q: "How do feedback and appeals work?",
            alt: [
                "When will we get feedback on our submission?",
                "How do I appeal?",
                "What if the Census Bureau rejects our addresses?",
                "Who handles appeals?",
                "How long do we have to appeal?",
                "Will we find out which addresses were accepted?",
                "What if our suggested addresses are not accepted?",
                "What happens if you turn down our changes?",
                "Can we dispute the results?"
            ],
            a: "**March 2029: Receive Feedback on LUCA Submissions and Option to Submit Appeals.** Governments receive address-level feedback on how their submissions are incorporated into the Census Address List. Governments must submit any appeals within 60 calendar days of receiving feedback to the Office of Management and Budget (OMB).\n\n" +
               "The Federal Register notice adds: \"The Census Bureau will not provide feedback on feature updates submitted within LUCA. The address list feedback includes detailed information about the results of the address updates submitted during LUCA Review and allows participating governments the option to appeal selected feedback results.\"\n\n" +
               "Additional training and materials will be added in March 2029 to accompany LUCA Feedback.",
            src: [{ s: "main", ref: "Important dates" }, { s: "frn" }]
        },

        /* ============ Tools ============ */

        {
            id: "tool-options", section: "tools",
            q: "What tools can I use to review the Census Address List?",
            alt: [
                "What software do we need for LUCA?",
                "Do I need my own GIS software?",
                "What is the difference between GUPS Web and Digital Download?",
                "Can I use ArcGIS or QGIS?",
                "How do I choose a product preference?",
                "Do I need to install anything?"
            ],
            a: "During LUCA Prep, only the Geographic Update Partnership Software (GUPS) Web will be available to support review of the Census Address List. This supports hands-on-training and is for practice only.\n\n" +
               "During LUCA Review, the LUCA Liaison will select the product preference in the GDPP during LUCA Response. LUCA participants will be able to review the Census Address List using **GUPS Web** or can download the Census Address List via **Digital Download** to use with their own tools.\n\n" +
               "To use Digital Download, LUCA participants will need their own Geographic Information System (GIS) tools and will need to comply with additional security measures.",
            src: [{ s: "main", ref: "What to expect" }]
        },

        {
            id: "matching", section: "tools",
            q: "What is the Address Matching Service?",
            alt: [
                "Can I match my address list against the census list?",
                "Is there a tool that compares our addresses to the Census Bureau's?",
                "How do I find which of our addresses are missing from the census list?"
            ],
            a: "From the Census Bureau’s \"Getting Ready for 2030 LUCA\" presentation: \"The Address Matching Service is one of the Census Bureau’s biggest innovations for 2030 LUCA. Governments that complete confidentiality agreements will be able to match their address list to the Census address list using the Census Bureau’s matching software.\"\n\n" +
               "The glossary describes address level matching functionality as part of GUPS Web, and the LUCA Wizard as a free online application that \"enables users to perform an address level match of their own address data to the Census Address List and conduct quality checks in advance of submission.\"",
            src: [{ s: "script" }, { s: "gloss" }]
        },

        {
            id: "geocoder-tools", section: "tools",
            q: "What LUCA tools are in the Census Geocoder, and what are the file limits?",
            alt: [
                "How do I use the LUCA Geocoder?",
                "How many records can I upload to the geocoder?",
                "What is the maximum file size for the geocoder?",
                "What is Batch LUCA Geocoding?",
                "What is the Batch LUCA Block Count List?",
                "Does the geocoder accept Excel files?",
                "Is the geocoder free and public?"
            ],
            a: "The LUCA tools are public and web-based, in the LUCA menu of the [Census Geocoder](" + GEOCODER + "):\n" +
               "- **Batch LUCA Geocoding** geocodes or verifies addresses.\n" +
               "- **Batch LUCA Block Count List (Participant)** tallies a participant’s addresses per census block.\n\n" +
               "Input must follow the Participant Address List Template. Accepted formats are pipe-separated (.psv or .txt) and Excel (.xls or .xlsx). The user guide states: \"Each file may contain no more than 10,000 records and must not exceed 5 MB in size.\"\n\n" +
               "The guide also cautions: \"Please note that not all addresses can be successfully geocoded.\" When no coordinates are supplied the geocoder \"generates approximate X, Y coordinates using address-range interpolation and a standardized offset from road centerlines,\" and \"during LUCA Review participants are expected to review the locations of geocoded addresses and correct point locations by placing them at the true housing unit location prior to LUCA submission.\"",
            src: [{ s: "geo" }]
        },

        {
            id: "aclf-get", section: "tools",
            q: "Where can I download the LUCA Address Count Listing Files?",
            alt: [
                "Where do I find the block counts for my government?",
                "How do I get my block count list?",
                "What is in the Address Count Listing File?",
                "What is a GOVID and where do I find mine?",
                "What columns are in the block count file?",
                "Can I see the counts before LUCA starts?"
            ],
            a: "The [LUCA Address Count Listing Files](" + SOURCES.aclf.url + ") include total housing units, group quarters, and transitory location counts by census tabulation block. Each file contains the counts for blocks within an active, functioning government. Some files also contain a count of addresses without a known location. These files will be updated to support each LUCA phase. Governments can access them before LUCA starts.\n\n" +
               "- Files are named `Census_Address_Block_Counts_<govid>.txt`.\n" +
               "- Fields: `STATE`, `COUNTY`, `TRACT`, `BLOCK`, `BLOCK_GEOID`, `TOTAL_HOUSING_UNITS`, `TOTAL_GROUP_QUARTERS`, `TOTAL_TRANSITORY_LOCATION`, `TOTAL_UNITS`.\n" +
               "- A government finds its GOVID in the [BAS Code Lists](https://www.census.gov/programs-surveys/bas/technical-documentation/code-lists.html).\n\n" +
               "To browse counts on a map instead, use the [Address Count Listing Files Viewer](" + ACLF_VIEWER + ").",
            src: [{ s: "main", ref: "Tools" }, { s: "aclf" }, { s: "tech" }]
        },

        {
            id: "training", section: "tools",
            q: "What training is available for LUCA?",
            alt: [
                "Are there webinars?",
                "Is there a recorded training I can watch?",
                "Where are the user guides?",
                "When will the LUCA overview guide be released?",
                "Where can I find program documentation?",
                "Will there be live question and answer sessions?",
                "Are there videos or tutorials?",
                "How can I learn how to do this?"
            ],
            a: "Details about LUCA participation will be available on the LUCA webpage starting in May 2027. This includes:\n" +
               "- A LUCA overview guide and other reference materials.\n" +
               "- Recorded LUCA training, available to watch on demand.\n" +
               "- Virtual training sessions offering the opportunity for questions and answers.\n\n" +
               "Additional training and materials will be added in October 2027 to support Digital Download options, and again in March 2029 to accompany LUCA Feedback.\n\n" +
               "Available now: the recorded [2030 LUCA Training Webinar](" + SOURCES.webinar.url + ") from June 2026, the [Guide to Comparing Address Counts by Block](" + SOURCES.guide.url + "), and the [LUCA Geocoder and Block Count List User Guide](" + SOURCES.geo.url + ").",
            src: [{ s: "main", ref: "What to expect" }, { s: "webinar" }]
        },

        /* ============ Building the list ============ */

        {
            id: "sources-local", section: "list",
            q: "What local sources can I use to build an address list?",
            alt: [
                "Where can we get address data?",
                "We don't have an address list, how do we start one?",
                "Can we use 911 or utility records?",
                "Can we use building permits or tax records?",
                "What is the National Address Database?"
            ],
            a: "Local address sources, such as building permits, E-911 address files, local utility records, annexation records, or taxation files may be available. The address list should include location information, such as latitude and longitude. Community-based organizations may also be a resource to identify any missing or hidden housing.\n\n" +
               "Only residential living quarters will be included in the frame for 2030 Census operations, so care should be taken to exclude other addressed structures, such as libraries, fire hydrants, or businesses.\n\n" +
               "One place to provide data is the [National Address Database (NAD)](https://www.transportation.gov/gis/national-address-database).",
            src: [{ s: "main", ref: "How to prepare" }]
        },

        {
            id: "coords", section: "list",
            q: "Are latitude and longitude coordinates required?",
            alt: [
                "Do I need coordinates for every address?",
                "Are lat/long values mandatory?",
                "Do we need GPS points?",
                "What if we don't have coordinates for our addresses?"
            ],
            a: "The Participant Address List Template states: \"ENTITY_LATITUDE and ENTITY_LONGITUDE will be required for LUCA submissions.\"\n\n" +
               "From the Census Bureau’s \"Getting Ready for 2030 LUCA\" presentation: \"Every address in the address list needs an accurate latitude and longitude coordinate to go along with it.\"\n\n" +
               "For geocoding, the FAQ says the Census Bureau strongly recommends using latitude/longitude coordinates as this will return the `BLOCK_GEOID` for that specific location. Enter latitude first, then longitude; the longitude coordinate always begins with a dash (-).",
            src: [{ s: "template" }, { s: "script" }, { s: "faq", ref: "Question 8" }]
        },

        {
            id: "template-fields", section: "list",
            q: "What fields are in the Participant Address List Template?",
            alt: [
                "What columns does my address file need?",
                "What is RECORD_ID?",
                "What makes a complete city-style address?",
                "How do I flag a group quarters or transitory location in the file?",
                "Which fields are for Puerto Rico addresses?",
                "What if an address has no ZIP Code?"
            ],
            a: "The [Participant Address List Template](" + SOURCES.template.url + ") has 27 fields: `RECORD_ID`, `ENTITY_STATE_CODE`, `ENTITY_COUNTY_CODE`, `ENTITY_TRACT`, `ENTITY_BLOCK`, `ENTITY_GEOID`, `COMPLETE_ADDRESS_NUMBER`, `COMPLETE_STREET_NAME`, `COMPLETE_SUBADDRESS`, `ZIP_CODE`, `LOCATION_DESCRIPTION`, `APTCOMPLEX`, `BUILDING_ID`, `URBANIZACION`, `AREANM1`, `AREANM2`, `KMHM`, `E_GQTLFLAG`, `E_GQTLTYPE`, `E_GQTL_NAME`, `E_GQFACILITY_NAME`, `NONCITY_STYLE_ADDRESS`, `NONCITY_STYLE_ZIP`, `MAP_SPOT_NUMBER`, `CITY_STYLE_ADDRESS_FLAG`, `ENTITY_LATITUDE`, `ENTITY_LONGITUDE`.\n\n" +
               "Notes from the template:\n" +
               "- \"Each individual address requires a unique RECORD_ID for geocoding, matching, and LUCA submissions... the field can use any 15 character primary key.\"\n" +
               "- \"A complete city-style address includes RECORD_ID, COMPLETE_ADDRESS_NUMBER, COMPLETE_STREET_NAME, COMPLETE_SUBADDRESS (if applicable), and ZIP_CODE. If ZIP_CODE is not available, include ENTITY_GEOID.\"\n" +
               "- \"If any component of a city-style address is not available, the CITY_STYLE_ADDRESS_FLAG field must be set to 'N'.\"\n" +
               "- `E_GQTLFLAG`: \"If Group quarter, populate with 'G'. If Transitory location, populate with 'T'. If housing unit, do not populate (leave it blank).\"\n" +
               "- `APTCOMPLEX`, `BUILDING_ID`, `URBANIZACION`, `AREANM1`, `AREANM2` and `KMHM` are only applicable to Puerto Rico addresses.",
            src: [{ s: "template" }]
        },

        {
            id: "hhu-adu", section: "list",
            q: "How do I list hidden housing units and accessory dwelling units (ADUs)?",
            alt: [
                "What is a hidden housing unit?",
                "How do I enter a basement apartment or garage conversion?",
                "How do I record an in-law unit or granny flat?",
                "What about units above stores?",
                "How do I add a unit with no unit number?",
                "How do I add a guest house, backyard cottage or mother-in-law suite?"
            ],
            a: "From the Participant Address List Template: \"A HHU is a housing unit that is not easily identifiable or locatable. HHU examples include units: converted in basements or attic spaces. recently added in a multi-unit building. above stores, restaurants, or other commercial buildings.\"\n\n" +
               "- For a hidden housing unit, enter `HHU` plus a sequential number in `COMPLETE_SUBADDRESS` (for example, \"101 Main St HHU1 77777\").\n" +
               "- For accessory dwelling units, use `ADU1`, `ADU2` and so on.\n\n" +
               "The template also notes: \"Some HHUs and ADUs may already exist in the Census Address List with designators such as basement or garage. For LUCA submissions, please verify they are not present.\"\n\n" +
               "The glossary defines an ADU as an independent (typically smaller) residential living quarter located on the same parcel as a larger primary living quarter. ADU examples include campers or mobile homes parked behind the main house, converted storage sheds or garages, and in-law units or secondary suites.",
            src: [{ s: "template", ref: "HHU and ADU Description tab" }, { s: "gloss" }]
        },

        /* ============ Counts ============ */

        {
            id: "compare-steps", section: "counts",
            q: "How do I compare my address counts with the Census counts by block?",
            alt: [
                "How do I do a block count comparison?",
                "What are the steps of a Block Review?",
                "How do I check if the census has the right number of addresses for us?",
                "How do I tally my addresses per block?"
            ],
            a: "The Guide to Comparing Address Counts by Block describes four steps:\n" +
               "- **Step 1:** Identify census blocks in your government.\n" +
               "- **Step 2:** Review census housing unit counts by census block.\n" +
               "- **Step 3:** Identify government sources and tally housing unit counts per census block.\n" +
               "- **Step 4:** Compare government block counts to census housing unit counts.\n\n" +
               "The guide notes that \"Each unit in a multi-unit structure is a separate housing unit,\" and that \"Differences in the counts may be not always due to difference in the inventory, but how multi-unit structures or group quarters are counted.\"\n\n" +
               "The \"Batch LUCA Block Count List\" tool in the [Census Geocoder](" + GEOCODER + ") can produce the per-block tally of your own addresses.",
            src: [{ s: "guide" }]
        },

        {
            id: "block-geoid", section: "counts",
            q: "What is a BLOCK_GEOID?",
            alt: [
                "What is a block GEOID?",
                "How many digits is a GEOID?",
                "What is the block identifier made of?",
                "What does GEOID mean?"
            ],
            a: "From the LUCA Geocoder user guide: \"A block GEOID is a unique 15-digit code used to identify a specific census block. It is made up of the combined codes for State, County, Tract, and Block. In some cases, a block may also include a one-character suffix.\"\n\n" +
               "The FAQ says all comparisons should be done within Census blocks, using the `BLOCK_GEOID` as the common identifier.",
            src: [{ s: "geo" }, { s: "faq", ref: "Question 7" }]
        },

        /* ============ Confidentiality ============ */

        {
            id: "confidentiality", section: "privacy",
            q: "What are the confidentiality requirements for LUCA?",
            alt: [
                "What is Title 13?",
                "Do we have to sign a confidentiality agreement?",
                "Who needs to sign the security checklist?",
                "Is the Census Address List confidential?",
                "Can I share the census addresses with other departments?",
                "Does everyone need to sign the agreement?"
            ],
            a: "Governments participating in the Address Review are required to complete the LUCA Security Checklist and Confidentiality Agreement.\n\n" +
               "All individuals who review or have access to Census Bureau Title 13 materials must first read and understand the Census Bureau’s LUCA Security Checklist and Confidentiality Agreement Guidelines and sign the LUCA Security Checklist and Confidentiality Agreement. Title 13 materials, including addresses and latitude and longitude coordinates (structure points), cannot be used to create, update, or modify a local, state, or tribal government’s address list or database. They must be kept confidential, and the information used solely for suggesting improvements to the Census Address List and maps.\n\n" +
               "Not every government needs to do this. Governments may find the address count meets expectations and no further review may be necessary; the block-level Address Count Listing Files can be reviewed without the agreement.",
            src: [{ s: "main", ref: "What to expect" }, { s: "gloss" }]
        },

        {
            id: "use-of-list", section: "privacy",
            q: "Can we use the Census Address List to update our own address database?",
            alt: [
                "Can we keep the census addresses for our own records?",
                "Can I copy census addresses into our GIS?",
                "Can we use Title 13 data for 911 or planning?",
                "Can we use the census coordinates locally?",
                "Can we load census addresses into our emergency dispatch system?",
                "Are we allowed to merge the census list into local records?"
            ],
            a: "No. The LUCA glossary states: \"Title 13 materials, including addresses and latitude and longitude coordinates (structure points), cannot be used to create, update, or modify a local, state, or tribal government’s address list or database. They must be kept confidential, and the information used solely for suggesting improvements to the Census Address List and maps.\"",
            src: [{ s: "gloss", ref: "Confidentiality Agreement" }]
        },

        {
            id: "closeout", section: "privacy",
            q: "What happens at LUCA Closeout?",
            alt: [
                "Do we have to destroy the census materials?",
                "How long can we keep the Census Address List?",
                "What do we do with Title 13 data when we are done?",
                "When does our access end?",
                "What is the destruction form?",
                "What do we do with the data after LUCA ends?",
                "What happens to the files when it is all over?"
            ],
            a: "**September 2029: Closeout.** The closeout phase marks the end of governments’ access to confidential LUCA materials. Each person with access to the Census Address List may retain the list and other 2030 LUCA materials until work on 2030 LUCA has concluded.\n\n" +
               "- For access via GUPS Web only, the Census Bureau will automatically conduct closeout activities, and no further action is needed.\n" +
               "- For participation using Digital Download during any portion of LUCA Review, all 2030 LUCA Title 13 materials need to be destroyed as outlined in the LUCA Security Checklist and Confidentiality Agreement Guidelines and the LUCA Destruction of Title 13 Materials form completed via the GDPP.",
            src: [{ s: "main", ref: "What to expect" }]
        },

        /* ============ Contact ============ */

        {
            id: "contact", section: "planning",
            q: "Who do I contact with questions about LUCA?",
            alt: [
                "Is there a help desk?",
                "What is the LUCA email address?",
                "Is there a phone number?",
                "How do I reach the Census Bureau about LUCA?",
                "Who can I talk to for help?",
                "I need support",
                "Who do I email if I get stuck?"
            ],
            a: "If you have additional questions regarding 2030 LUCA, email [2030.LUCA@census.gov](mailto:2030.LUCA@census.gov).\n\n" +
               "If there are concerns about address coverage before LUCA begins, the FAQ says to contact Geography Division at [geo.address.updates@census.gov](mailto:geo.address.updates@census.gov) to determine if local source files could be provided to support address maintenance activities.\n\n" +
               "The 2030 LUCA page does not list a phone number.",
            src: [{ s: "main", ref: "Questions" }, { s: "faq", ref: "Question 12" }]
        }
    ];

    /* ------------------------------------------------------
       GLOSSARY — quoted from the official LUCA Glossary/Key
       Terms PDF. Turned into "What is …?" entries below.
       ------------------------------------------------------ */

    var GLOSSARY = [
        ["Accessory Dwelling Unit (ADU)", ["ADU", "in-law unit", "granny flat"],
            "An ADU is an independent (typically smaller) residential living quarter located on the same parcel as a larger primary living quarter. ADUs have a separate entrance, and generally have their own kitchen, bathroom, and sleeping area. ADU examples include campers or mobile homes parked behind the main house, converted storage sheds or garages, and in-law units or secondary suites."],
        ["Address Count Listing Files (ACLF)", ["ACLF", "Census Address Block Count Files", "block count list"],
            "The ACLF files include total housing unit counts, group quarter counts, and transitory location counts by current census tabulation block. These state level files are generated twice a year based on data from July and November and include data for all 50 States, the District of Columbia, Puerto Rico, and the Island Areas. These files are also known as Census Address Block Count Files."],
        ["Address Review", ["address level review"],
            "During Address Review, authorized LUCA participants will be able to review the Census Address List, and identify suggested additions, deletions, conversions, or moving of residential addresses. This is also known as an address level review."],
        ["Block Review", ["block level review"],
            "LUCA Review starts with a Block Review to determine if overall and localized counts meet expectations. In many cases this will be done by comparing Census block totals to block totals from government address lists. In some cases, the review may be conducted by using a viewer to browse specific areas of concern (based on community knowledge). Results of the block level review will inform the LUCA Response and next steps."],
        ["Census Address List", ["census address frame", "master address list"],
            "The Census Address List is maintained by the U.S. Census Bureau and includes street address or other descriptive information about the location where people live. This inventory is frequently updated and is used as the address frame for the 2030 Census."],
        ["Census Block", ["tabulation block", "census tabulation block"],
            "A census block is the smallest geographic unit used by the U.S. Census Bureau to collect and report data. It is usually defined by physical features (roads, streams) or sometimes invisible boundaries (property lines, city limits)."],
        ["Digital Download", [],
            "Option for LUCA Submission where a government downloads the Census Address List and uses their own Geographic Information System (GIS) software to identify additions, deletions, conversions, or moving of residential addresses in the required format. Census quality checks will still be required. Additional security measures will be needed for governments requesting Digital Download."],
        ["Geography Division Partner Portal (GDPP)", ["GDPP", "partner portal"],
            "The GDPP is a secure, centralized information hub for Geographic Partnership Programs. The GDPP provides government partners with documentation and tracking of census-related partnership program activities and provides partners with access to resources, data tools, and communication channels to facilitate coordination and information sharing. The GDPP is the only way that partners can register for LUCA and delegate others to have access to LUCA information."],
        ["Geographic Update Partnership Software (GUPS) Web", ["GUPS", "GUPS Web"],
            "This free web-based Geographic Information System (GIS) allows LUCA participants to conduct a full LUCA Review. Participants will have access to the LUCA Address Count Listing Files, address level matching functionality, an environment to identify additions, deletions, conversions, or moving of residential addresses in the required format, and conduct quality checks. As a self-contained system, GUPS Web will allow for an easier closeout at the end of LUCA."],
        ["Living Quarters", ["LQ"],
            "A living quarters (LQ) is typically a structure that is intended for residential use. However, any structure or place where someone is living (or where someone is sleeping without having a usual home elsewhere) is also considered a living quarters, even if it is not intended for residential use. Living quarters include housing units, group quarters, and transitory locations. See the [Baseline 2030 Living Quarters Definitions and Code Lists](" + LQ_DEFS + ")."],
        ["the LUCA Geocoder", ["LUCA Geocoder"],
            "A tool provided by the U.S. Census Bureau to identify current Census tabulation blocks for provided addresses."],
        ["a LUCA Liaison", ["LUCA Liaison", "liaison role", "What does the LUCA Liaison do?", "Who is our point of contact?"],
            "The LUCA Liaison serves as the primary point of contact for LUCA for the government. The Tribal Leader or Highest Elected/Appointed Official designates a LUCA Liaison as part of the LUCA registration. LUCA Liaisons can identify additional LUCA Reviewers and have the responsibility to complete the LUCA Response Form. During LUCA Review, if an Address Review is requested, the LUCA Liaison completes the Product Preference Form, makes the LUCA Submission, and ensures Closeout is completed. This is often a person in the area most knowledgeable about the address inventory for the government or a designated liaison for all Census interactions. The LUCA Liaison does not need to be a direct employee of the government."],
        ["a LUCA Reviewer", ["LUCA Reviewer", "reviewer role", "What does a LUCA Reviewer do?"],
            "LUCA Reviewers can be designated by the LUCA Liaison to be another contact for LUCA and assist with address reviews. All individuals who review or have access to Census Bureau Title 13 materials must first read and understand the Census Bureau’s LUCA Security Checklist and Confidentiality Agreement Guidelines and sign the LUCA Security Checklist and Confidentiality Agreement."],
        ["the LUCA Response", ["LUCA Response", "response form"],
            "The LUCA Response lets the Census Bureau know if the government conducted LUCA research and block counts reviewed in Block Review met expectations, if the government is requesting an Address Review, or if the government is not participating in LUCA Review for other reasons. LUCA Responses can be provided in both the LUCA Prep and LUCA Review phases."],
        ["the LUCA Review phase", ["LUCA Review"],
            "The LUCA Review phase is conducted from October 2027 through March 2028. Governments that complete registration and confidentiality requirements may review the Census Address List and submit suggestions for the addition, deletion, conversion, or moving of residential addresses, as well as the addition or deletion of road features. An address level review can be conducted by using GUPS Web or Digital Download."],
        ["the LUCA Wizard", ["LUCA Wizard"],
            "This free online application enables users to perform an address level match of their own address data to the Census Address List and conduct quality checks in advance of submission. The LUCA Wizard uses secure transfer to and from participants. LUCA participants will need to prepare submissions using their own software and take precautions to maintain confidentiality of census address materials."],
        ["an ungeocoded address", ["ungeocoded address", "addresses without a known location"],
            "Ungeocoded addresses are addresses where the Census Bureau is unable to determine the precise location, or which census tract and census block the address is located in."]
    ];

    GLOSSARY.forEach(function (row, index) {
        var term = row[0];
        var bare = term.replace(/^(the|a|an) /, "");
        var alt = ["Define " + bare, bare + " meaning", "What does " + bare + " mean?"];

        row[1].forEach(function (other) {
            alt.push(/\?$/.test(other) ? other : "What is " + other + "?");
        });

        ENTRIES.push({
            id: "term-" + (index + 1),
            section: "terms",
            q: "What is " + term + "?",
            alt: alt,
            a: row[2],
            src: [{ s: "gloss", ref: bare }]
        });
    });

    /* ------------------------------------------------------
       Things shown around the chat
       ------------------------------------------------------ */

    var RESOURCES = [
        { title: "2030 LUCA web page", url: SOURCES.main.url, kind: "WEB" },
        { title: "Frequently asked questions", url: SOURCES.faq.url, kind: "PDF" },
        { title: "Glossary and key terms", url: SOURCES.gloss.url, kind: "PDF" },
        { title: "Comparing address counts", url: SOURCES.guide.url, kind: "PDF" },
        { title: "Geocoder user guide", url: SOURCES.geo.url, kind: "PDF" },
        { title: "Address list template", url: SOURCES.template.url, kind: "XLSX" },
        { title: "Address count files", url: SOURCES.aclf.url, kind: "DATA" },
        { title: "Census Geocoder", url: GEOCODER, kind: "TOOL" },
        { title: "Training webinar", url: SOURCES.webinar.url, kind: "VIDEO" }
    ];

    /* Example questions on the welcome screen. They are worded the way a
       visitor would ask, on purpose, to show that exact wording is not needed. */
    var STARTERS = [
        { topic: "Eligibility", question: "Can my town take part in LUCA?" },
        { topic: "Deadlines", question: "When is everything due?" },
        { topic: "Address lists", question: "How do I list an apartment building?" },
        { topic: "Geocoder", question: "My addresses aren’t geocoding. What’s wrong?" }
    ];

    var TIMELINE = [
        { label: "LUCA Prep", when: "May – Aug 2027" },
        { label: "LUCA Review", when: "Oct 2027 – Mar 2028" },
        { label: "Submissions due", when: "Mar 31, 2028" },
        { label: "Feedback", when: "Mar 2029" }
    ];

    window.LUCA = window.LUCA || {};

    window.LUCA.KB = {
        checked: "2026-12-31",
        sources: SOURCES,
        sections: SECTIONS,
        entries: ENTRIES,
        resources: RESOURCES,
        starters: STARTERS,
        timeline: TIMELINE
    };

})();
