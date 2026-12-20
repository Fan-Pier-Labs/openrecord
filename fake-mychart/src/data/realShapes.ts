// GENERATED response-shape skeletons observed on real MyChart instances.
// Regenerate with the capture/diff harness described in the README (Fidelity
// section). Every leaf is a neutral default -- empty string, 0, false, null --
// so this file records STRUCTURE, never data. A dict with the single key "*"
// is a map keyed by opaque ids; conformToShape applies the "*" shape to every
// key the fixture provides. Arrays hold one element: the element shape.
//
// These drive conformToShape (see shape.ts): route handlers fill any field a
// fixture omits with the neutral default, so fake responses always carry the
// full set of fields a real instance returns, for every patient dataset.

// /api/allergies/loadallergies
export const loadAllergies = {
  "dataList": [],
  "dateOfBirth": "",
  "hasUpdateSecurity": false,
  "hasStandAloneUpdateSecurity": false,
  "showDxrRefreshBanner": false,
  "showDxrBannerAction": false,
  "preTextStringKey": "",
  "allergiesStatus": 0
} as const;

// /api/documents/viewer/loadotherdocuments
export const loadOtherDocuments = {
  "documents": [
    {
      "blobCat": "",
      "dcsID": "",
      "docID": "",
      "date": "",
      "dateRaw": "",
      "dat": "",
      "docExt": "",
      "docDesc": "",
      "docType": "",
      "pendingApprovalStatus": 0,
      "rejectionReasonFreetext": "",
      "wasESigned": false,
      "downloadOnly": false,
      "new": false,
      "isExpired": false,
      "pendingRequiredSignatures": false,
      "onlyAllowedPreview": false
    }
  ]
} as const;

// /api/documents/viewer/getdocumentdetailslegacy (and getdocumentdetails: same field set)
export const getDocumentDetailsLegacy = {
  "dcsId": "",
  "token": "",
  "orgId": "",
  "displayName": "",
  "userFriendlyDisplayName": "",
  "legacyEncryption": false,
  "isMobile": false,
  "fileDescription": "",
  "allowPreview": false,
  "downloadUrl": "",
  "previewUrl": "",
  "mimeType": ""
} as const;

// /api/conversations/getconversationlist
export const getConversationList = {
  "legacyXUnreadCount": 0,
  "conversations": [
    {
      "contexts": [],
      "subject": "",
      "tags": {
        "Messages": false,
        "Unread": false
      },
      "previewText": "",
      "hasAttachments": false,
      "hasTasks": false,
      "hasUrgentMsgs": false,
      "legacyMessageDetailsUrl": "",
      "audience": [],
      "hasLoadAllUsers": false,
      "allowBulkActions": false,
      "hthId": "",
      "messages": [
        {
          "wmgId": "",
          "isUnread": false,
          "deliveryInstantISO": "",
          "body": "",
          "author": {
            "displayName": "",
            "empKey": ""
          },
          "attachments": [],
          "tasks": [],
          "suggestedActions": []
        }
      ],
      "hasMoreMessages": false,
      "messageType": "",
      "userKeys": [
        ""
      ],
      "userOverrideNames": {
        "*": ""
      },
      "maskedUserNames": [],
      "showOtherViewersOption": false,
      "viewerKeys": [
        ""
      ],
      "organizationId": ""
    }
  ],
  "localSummary": {
    "hasMoreConversations": false,
    "newestLoadedInstantISO": "",
    "numberLoaded": 0,
    "oldestLoadedInstantISO": "",
    "oldestSearchedInstantISO": "",
    "pagingInfo": 0
  },
  "users": {
    "*": {
      "empId": "",
      "name": "",
      "outOfContactEndDate": "",
      "outOfContactContext": 0,
      "outOfContactContextString": "",
      "photoUrl": "",
      "providerId": "",
      "organizationId": ""
    }
  },
  "viewers": {
    "*": {
      "wprId": "",
      "name": "",
      "isSelf": false,
      "isShown": false,
      "isSelected": false,
      "organizationId": ""
    }
  },
  "externalSummaries": {}
} as const;

// /api/conversations/getconversationmessages
// One page of a single conversation: the conversation object, with `messages`
// holding the page. Same element shape the listing inlines, minus every
// listing-level field (no `subject`, no `users` / `viewers` name maps -- those
// come from getconversationdetails or the listing).
export const getConversationMessages = {
  "contexts": [],
  "hthId": "",
  "messages": [
        {
          "wmgId": "",
          "isUnread": false,
          "deliveryInstantISO": "",
          "body": "",
          "author": {
            "displayName": "",
            "empKey": ""
          },
          "attachments": [
            {
              "type": 0,
              "dcsId": "",
              "etxId": "",
              "name": "",
              "fileExtension": "",
              "legacyUrlForCommunityJump": "",
              "organizationId": ""
            }
          ],
          "tasks": [],
          "suggestedActions": []
        }
  ],
  "hasMoreMessages": false,
  "messageType": "",
  "userKeys": [
    ""
  ],
  "userOverrideNames": {
    "*": ""
  },
  "maskedUserNames": [],
  "showOtherViewersOption": false,
  "viewerKeys": [
    ""
  ],
  "organizationId": ""
} as const;

// /api/conversations/getconversationdetails
// Everything getconversationmessages returns plus the thread's own metadata --
// `subject`, `totalMessages`, and the `users` / `viewers` maps that turn a
// message author's empKey / wprKey into a display name.
//
// Two fields deliberately absent. `messageIdUsedToLoad` is returned ONLY when
// the request carries a `messageId`, which the fake does not model, so serving
// it would invent a field no instance sends for the request being made. And the
// "which message was last seen" field is not the same everywhere: three of the
// four captured instances send `lastViewedByStaffMsgId` and one sends
// `firstUnreadMsgId` instead, so neither is a shape all of them share.
export const getConversationDetails = {
  "contexts": [],
  "lastViewedByStaffMsgId": "",
  "lastViewedByStaffInstantISO": "",
  "numUnread": 0,
  "replyUrl": "",
  "replyFlags": {
    "canReply": false,
    "cannotReplyReason": 0
  },
  "totalMessages": 0,
  "users": {
    "*": {
      "empId": "",
      "name": "",
      "outOfContactEndDate": "",
      "outOfContactContext": 0,
      "outOfContactContextString": "",
      "photoUrl": "",
      "providerId": "",
      "organizationId": ""
    }
  },
  "viewers": {
    "*": {
      "wprId": "",
      "name": "",
      "isSelf": false,
      "isShown": false,
      "isSelected": false,
      "organizationId": ""
    }
  },
  "hasPreviouslyViewed": false,
  "subject": "",
  "tags": {
    "Messages": false
  },
  "previewText": "",
  "hasAttachments": false,
  "hasTasks": false,
  "hasUrgentMsgs": false,
  "legacyMessageDetailsUrl": "",
  "audience": [
    {
      "empId": "",
      "hipId": "",
      "name": "",
      "providerId": ""
    }
  ],
  "hasLoadAllUsers": false,
  "allowBulkActions": false,
  "hthId": "",
  "messages": [
        {
          "wmgId": "",
          "isUnread": false,
          "deliveryInstantISO": "",
          "body": "",
          "author": {
            "displayName": "",
            "empKey": ""
          },
          "attachments": [
            {
              "type": 0,
              "dcsId": "",
              "etxId": "",
              "name": "",
              "fileExtension": "",
              "legacyUrlForCommunityJump": "",
              "organizationId": ""
            }
          ],
          "tasks": [],
          "suggestedActions": []
        }
  ],
  "hasMoreMessages": false,
  "messageType": "",
  "userKeys": [
    ""
  ],
  "userOverrideNames": {
    "*": ""
  },
  "maskedUserNames": [],
  "showOtherViewersOption": false,
  "viewerKeys": [
    ""
  ],
  "organizationId": ""
} as const;

// /api/education/getpateducationtitles
export const getPatEducationTitles = [
  {
    "elementId": "",
    "displayName": "",
    "assignedDate": "",
    "eduKey": "",
    "numTopics": 0,
    "numPoints": 0,
    "isAdmitted": false,
    "encounterContext": 0,
    "wasAssignedThisVisit": false,
    "canUserTrackUnderstanding": false,
    "numPagesReviewed": 0,
    "numPagesUnderstood": 0,
    "numPagesQuestions": 0,
    "thumbnailImage": "",
    "thumbnailImageBlobToken": "",
    "thumbnailIcon": 0,
    "tvSupported": false,
    "removeThumbnails": false
  }
] as const;

// /api/goals/loadcareteamgoals
export const loadCareTeamGoals = {
  "careTeamGoals": [],
  "hasChartGraphSecurity": false,
  "isSharingNotesEnabled": false,
  "quickLinkDictionary": {
    "HealthSummary": "",
    "HealthIssues": "",
    "Allergies": "",
    "Immunizations": "",
    "PreventiveCare": "",
    "Medications": "",
    "TrackMyHealth": ""
  }
} as const;

// /api/goals/loadpatientgoals
export const loadPatientGoals = {
  "patientGoals": [
    {
      "goalId": "",
      "goalType": 0,
      "readings": [],
      "complianceType": 0,
      "lastUpdatedDate": "",
      "creationDate": "",
      "isSharingNotesEnabled": false
    }
  ],
  "hasChartGraphSecurity": false,
  "isSharingNotesEnabled": false,
  "quickLinkDictionary": {
    "HealthSummary": "",
    "HealthIssues": "",
    "Allergies": "",
    "Immunizations": "",
    "PreventiveCare": "",
    "Medications": "",
    "TrackMyHealth": ""
  }
} as const;

// /api/health-summary/fetchh2gheader
export const fetchH2GHeader = {
  "lastVisit": {
    "date": "",
    "visitType": "",
    "visitDetailsURL": "",
    "visitCategory": "",
    "openRemotely": false,
    "mode": ""
  },
  "nextVisit": {
    "date": "",
    "visitType": "",
    "visitDetailsURL": "",
    "visitCategory": "",
    "openRemotely": false,
    "mode": ""
  },
  "upcomingVisitsList": [
    {
      "hasPaymentFeature": false,
      "hasQuestionnaireFeature": false,
      "hasNewPvdFeature": false,
      "primaryDate": "",
      "csnForECheckIn": "",
      "isNoShow": false,
      "leftWithoutSeen": false,
      "hasDownloadSummaryLink": false,
      "hasTransmitSummaryLink": false,
      "canRedirectToApptDetails": false,
      "isClinicalInformationAvailable": false,
      "ownedBy": 0,
      "isApptDetailsEnabled": false,
      "isRequestCancelEnabled": false,
      "isDirectCancelEnabled": false,
      "isRescheduleEnabled": false,
      "isCopayEnabled": false,
      "isVisitSummaryEnabled": false,
      "isDownloadSummaryEnabled": false,
      "isTransmitCEEnabled": false,
      "isTransmitDirectEnabled": false,
      "isDischargeInstrEnabled": false,
      "isPatHandoutsEnabled": false,
      "isIPReviewEnabled": false,
      "isDischargeSummaryEnabled": false,
      "isProviderLinkEnabled": false,
      "isPreadmissionEnabled": false,
      "isEcheckInCompleted": false,
      "csn": "",
      "id": "",
      "referenceID": "",
      "organizationLinks": [],
      "organization": {
        "organizationId": "",
        "hasChildOrgs": false,
        "organizationName": "",
        "isLocal": false,
        "logoUrl": "",
        "address": [
          ""
        ],
        "isSSO": false,
        "incompleteH2GSetup": false,
        "isGeneric": false,
        "payerOrgDetails": {
          "isPayerOnly": false,
          "isPayvider": false,
          "isPayer": false,
          "isPayerLicensedForMyChart": false
        },
        "isMyChartCentral": false,
        "isSameOrganization": false
      },
      "month": 0,
      "dateOfMonth": "",
      "year": "",
      "isLocal": false,
      "isNonEpic": false,
      "isSingleProvider": false,
      "canShowTelemedicine": false,
      "dat": "",
      "date": "",
      "time": "",
      "isAM": false,
      "isClientTime": false,
      "clientTimeZoneMarker": "",
      "encounterType": 0,
      "visitTypeName": "",
      "instant": "",
      "canShowArrivalTime": false,
      "hasDuration": false,
      "canShowPayments": false,
      "shortDate": "",
      "isTimeToBeDetermined": false,
      "isHideVisitTime": false,
      "canShowAppointmentTime": false,
      "timeZone": "",
      "providers": [
        {
          "encryptedId": "",
          "name": "",
          "type": 0,
          "photoUrl": "",
          "photoLink": "",
          "webPageUrl": "",
          "hasPhotoOnBlob": false,
          "photoBlobToken": "",
          "isPerson": false,
          "department": {
            "id": "",
            "name": "",
            "address": [
              ""
            ],
            "hasAddress": false,
            "phoneNumber": "",
            "instructions": [],
            "shouldShowInstructions": false,
            "timeZone": "",
            "arrivalLocation": "",
            "specialty": {
              "value": "",
              "title": "",
              "abbreviation": ""
            },
            "canShowDrivingDirections": false,
            "isPreadmissionLocation": false
          },
          "photoClass": ""
        }
      ],
      "otherProviders": [],
      "numberOfOthers": 0,
      "primaryProvider": {
        "encryptedId": "",
        "name": "",
        "type": 0,
        "photoUrl": "",
        "photoLink": "",
        "webPageUrl": "",
        "hasPhotoOnBlob": false,
        "photoBlobToken": "",
        "isPerson": false,
        "department": {
          "id": "",
          "name": "",
          "address": [
            ""
          ],
          "hasAddress": false,
          "phoneNumber": "",
          "instructions": [],
          "shouldShowInstructions": false,
          "timeZone": "",
          "arrivalLocation": "",
          "specialty": {
            "value": "",
            "title": "",
            "abbreviation": ""
          },
          "canShowDrivingDirections": false,
          "isPreadmissionLocation": false
        },
        "photoClass": ""
      },
      "primaryProviderName": "",
      "primaryDepartment": {
        "id": "",
        "name": "",
        "address": [
          ""
        ],
        "hasAddress": false,
        "phoneNumber": "",
        "instructions": [],
        "shouldShowInstructions": false,
        "timeZone": "",
        "arrivalLocation": "",
        "specialty": {
          "value": "",
          "title": "",
          "abbreviation": ""
        },
        "canShowDrivingDirections": false,
        "isPreadmissionLocation": false
      },
      "canRequestCancel": false,
      "isCanceled": false,
      "canReschedule": false,
      "rescheduledDat": "",
      "isDetailsEnabled": false,
      "isInHomeVisit": false,
      "eCheckIn": {
        "status": {
          "value": "",
          "title": "",
          "abbreviation": ""
        },
        "isNotStarted": false,
        "isInProgress": false,
        "isComplete": false,
        "barcode": "",
        "hasBarcodeStep": false,
        "clinicSteps": [],
        "requiredECheckInSteps": [],
        "hasQuestionnaireLink": false,
        "isAdmission": false,
        "isSurgery": false,
        "isQnrAfterBarcode": false,
        "isConfirmationView": false,
        "hasSignUpLink": false,
        "isRequiredForTelemedicine": false,
        "canShow": false,
        "hasPaymentECheckInStep": false,
        "hasQuestionnaireStep": false,
        "isInHelloPatientWindow": false,
        "multiPhaseOn": false
      },
      "canShowECheckIn": false,
      "shouldDeprecateECheckInBrand": false,
      "canShowECheckInComplete": false,
      "isECheckInComplete": false,
      "isEcheckInEnabled": false,
      "isECheckInIncomplete": false,
      "canECheckIn": false,
      "shouldShowECheckInInGuideBanner": false,
      "canShowAddToCalendar": false,
      "isPastVisit": false,
      "highlightDate": "",
      "isDrivingDirectionsEnabled": false,
      "confirmationStatus": 0,
      "isConfirmed": false,
      "isCancelRequestSent": false,
      "canDirectlyCancel": false,
      "isUsingFallbackVisitTypeName": false,
      "chiefComplaint": "",
      "hasSentUpgradeRequest": false,
      "canSendUpgradeRequest": false,
      "isUserInitiatedArrivalAllowed": false,
      "selfArrivalMechanism": 0,
      "geolocationArrival": 0,
      "arrivalStatus": 0,
      "patientNextStepInstructions": "",
      "arrivalAdditionalActions": [],
      "isProxyRequestMinorFormOn": false,
      "proxyRequestMinorForm": "",
      "telehealthMode": 0,
      "isUnverifiedOnDemandVideoVisit": false,
      "inProgress": false,
      "isResidentialMed": false,
      "showPFIOLink": false,
      "isCEOptedIn": false,
      "userMyChartStatus": 0,
      "encounterIsSurgery": false,
      "encounterIsEDVisit": false,
      "isPreadmission": false,
      "isHovPreadmission": false,
      "hasProcedures": false,
      "numberOfProcedures": 0,
      "hasComponentVisits": false,
      "hasPaymentInfo": false,
      "isFullyPaid": false,
      "completeECheckInCount": 0,
      "totalECheckInCount": 0
    }
  ],
  "pastVisitsList": [
    {
      "hasPaymentFeature": false,
      "hasQuestionnaireFeature": false,
      "hasNewPvdFeature": false,
      "isNotViewed": false,
      "isViewStatusVisible": false,
      "isClinicalNoteAvailable": false,
      "isNotesOnly": false,
      "isVisitAmbulatory": false,
      "feedbackQnrIDs": [],
      "isAmbPastVisitDetailsEnabled": false,
      "isAllIPSecurityPointsDisabled": false,
      "isIPPastVisitDetailsEnabled": false,
      "isPastVisitDetailsEnabled": false,
      "showVisitDetails": false,
      "primaryDate": "",
      "csnForECheckIn": "",
      "isNoShow": false,
      "leftWithoutSeen": false,
      "hasDownloadSummaryLink": false,
      "hasTransmitSummaryLink": false,
      "canRedirectToApptDetails": false,
      "pastVisitBucket": "",
      "isClinicalInformationAvailable": false,
      "ownedBy": 0,
      "isApptDetailsEnabled": false,
      "isRequestCancelEnabled": false,
      "isDirectCancelEnabled": false,
      "isRescheduleEnabled": false,
      "isCopayEnabled": false,
      "isVisitSummaryEnabled": false,
      "isDownloadSummaryEnabled": false,
      "isTransmitCEEnabled": false,
      "isTransmitDirectEnabled": false,
      "isDischargeInstrEnabled": false,
      "isPatHandoutsEnabled": false,
      "isIPReviewEnabled": false,
      "isDischargeSummaryEnabled": false,
      "isProviderLinkEnabled": false,
      "isPreadmissionEnabled": false,
      "isEcheckInCompleted": false,
      "csn": "",
      "id": "",
      "referenceID": "",
      "organizationLinks": [],
      "organization": {
        "organizationId": "",
        "hasChildOrgs": false,
        "organizationName": "",
        "isLocal": false,
        "logoUrl": "",
        "address": [
          ""
        ],
        "isSSO": false,
        "incompleteH2GSetup": false,
        "isGeneric": false,
        "payerOrgDetails": {
          "isPayerOnly": false,
          "isPayvider": false,
          "isPayer": false,
          "isPayerLicensedForMyChart": false
        },
        "isMyChartCentral": false,
        "isSameOrganization": false
      },
      "month": 0,
      "dateOfMonth": "",
      "year": "",
      "isLocal": false,
      "isNonEpic": false,
      "isSingleProvider": false,
      "canShowTelemedicine": false,
      "dat": "",
      "date": "",
      "time": "",
      "isAM": false,
      "isClientTime": false,
      "clientTimeZoneMarker": "",
      "encounterType": 0,
      "visitTypeName": "",
      "instant": "",
      "canShowArrivalTime": false,
      "hasDuration": false,
      "canShowPayments": false,
      "shortDate": "",
      "isTimeToBeDetermined": false,
      "isHideVisitTime": false,
      "canShowAppointmentTime": false,
      "timeZone": "",
      "providers": [
        {
          "encryptedId": "",
          "name": "",
          "type": 0,
          "photoUrl": "",
          "photoLink": "",
          "webPageUrl": "",
          "hasPhotoOnBlob": false,
          "photoBlobToken": "",
          "isPerson": false,
          "department": {
            "id": "",
            "name": "",
            "address": [
              ""
            ],
            "hasAddress": false,
            "phoneNumber": "",
            "instructions": [],
            "shouldShowInstructions": false,
            "timeZone": "",
            "arrivalLocation": "",
            "specialty": {
              "value": "",
              "title": "",
              "abbreviation": ""
            },
            "canShowDrivingDirections": false,
            "isPreadmissionLocation": false
          },
          "photoClass": ""
        }
      ],
      "otherProviders": [],
      "numberOfOthers": 0,
      "primaryProvider": {
        "encryptedId": "",
        "name": "",
        "type": 0,
        "photoUrl": "",
        "photoLink": "",
        "webPageUrl": "",
        "hasPhotoOnBlob": false,
        "photoBlobToken": "",
        "isPerson": false,
        "department": {
          "id": "",
          "name": "",
          "address": [
            ""
          ],
          "hasAddress": false,
          "phoneNumber": "",
          "instructions": [],
          "shouldShowInstructions": false,
          "timeZone": "",
          "arrivalLocation": "",
          "specialty": {
            "value": "",
            "title": "",
            "abbreviation": ""
          },
          "canShowDrivingDirections": false,
          "isPreadmissionLocation": false
        },
        "photoClass": ""
      },
      "primaryProviderName": "",
      "primaryDepartment": {
        "id": "",
        "name": "",
        "address": [
          ""
        ],
        "hasAddress": false,
        "phoneNumber": "",
        "instructions": [],
        "shouldShowInstructions": false,
        "timeZone": "",
        "arrivalLocation": "",
        "specialty": {
          "value": "",
          "title": "",
          "abbreviation": ""
        },
        "canShowDrivingDirections": false,
        "isPreadmissionLocation": false
      },
      "canRequestCancel": false,
      "isCanceled": false,
      "canReschedule": false,
      "rescheduledDat": "",
      "isDetailsEnabled": false,
      "isInHomeVisit": false,
      "canShowECheckIn": false,
      "shouldDeprecateECheckInBrand": false,
      "canShowECheckInComplete": false,
      "isECheckInComplete": false,
      "isEcheckInEnabled": false,
      "isECheckInIncomplete": false,
      "canECheckIn": false,
      "shouldShowECheckInInGuideBanner": false,
      "canShowAddToCalendar": false,
      "isPastVisit": false,
      "highlightDate": "",
      "isDrivingDirectionsEnabled": false,
      "confirmationStatus": 0,
      "isConfirmed": false,
      "isCancelRequestSent": false,
      "canDirectlyCancel": false,
      "isUsingFallbackVisitTypeName": false,
      "chiefComplaint": "",
      "hasSentUpgradeRequest": false,
      "canSendUpgradeRequest": false,
      "isUserInitiatedArrivalAllowed": false,
      "selfArrivalMechanism": 0,
      "geolocationArrival": 0,
      "patientNextStepInstructions": "",
      "arrivalAdditionalActions": [],
      "isProxyRequestMinorFormOn": false,
      "proxyRequestMinorForm": "",
      "telehealthMode": 0,
      "isUnverifiedOnDemandVideoVisit": false,
      "inProgress": false,
      "isResidentialMed": false,
      "showPFIOLink": false,
      "isCEOptedIn": false,
      "userMyChartStatus": 0,
      "encounterIsSurgery": false,
      "encounterIsEDVisit": false,
      "isPreadmission": false,
      "isHovPreadmission": false,
      "hasProcedures": false,
      "numberOfProcedures": 0,
      "hasComponentVisits": false,
      "hasPaymentInfo": false,
      "isFullyPaid": false,
      "completeECheckInCount": 0,
      "totalECheckInCount": 0
    }
  ]
} as const;

// /api/health-summary/fetchhealthsummary
export const fetchHealthSummary = {
  "header": {
    "patientAge": "",
    "height": {
      "value": "",
      "dateRecorded": ""
    },
    "weight": {
      "value": "",
      "dateRecorded": ""
    },
    "bloodType": ""
  },
  "isPatientAdmitted": false,
  "isProxyContext": false,
  "patientFirstName": "",
  "schoolReportInfo": {
    "schoolReportTitle": "",
    "schoolReportID": ""
  },
  "actionPlans": [],
  "canAccessSharingHub": false,
  "quickLinkDictionary": {
    "HealthIssues": "",
    "Allergies": "",
    "Immunizations": "",
    "Visits": "",
    "PreventiveCare": "",
    "SchoolHealthSummary": "",
    "CareJourneyDetails": "",
    "SendAMessage": "",
    "CareTeam": "",
    "MyConditions": ""
  },
  "conditionList": [],
  "journeyList": []
} as const;

// /api/healthissues/loadhealthissuesdata
export const loadHealthIssuesData = {
  "dataList": [
    {
      "healthIssueItem": {
        "name": "",
        "id": "",
        "formattedDateNoted": "",
        "action": 0,
        "isReadOnly": false
      },
      "localItem": {
        "name": "",
        "id": "",
        "formattedDateNoted": "",
        "action": 0,
        "isReadOnly": false
      },
      "externalItems": [],
      "externalOrgs": [],
      "contentLinkURL": "",
      "contentLinkPath": "",
      "target": "",
      "hasLocalInstance": false
    }
  ],
  "hasUpdateSecurity": false,
  "hasStandAloneUpdateSecurity": false,
  "alwaysShowSearchMore": false,
  "showDxrRefreshBanner": false,
  "showDxrBannerAction": false,
  "preTextStringKey": "",
  "dateOfBirth": "",
  "healthIssuesUrl": ""
} as const;

// /api/histories/loadhistoriesviewmodel
export const loadHistoriesViewModel = {
  "surgicalHistory": {
    "surgeries": [
      {
        "surgeryName": "",
        "surgeryDate": ""
      }
    ],
    "surgicalHistoryNotes": ""
  },
  "medicalHistory": {
    "diagnoses": [
      {
        "diagnosisName": "",
        "diagnosisDate": ""
      }
    ],
    "medicalHistoryNotes": ""
  },
  "familyHistoryAndStatus": {
    "familyMembers": [
      {
        "nameOrAlias": "",
        "sexId": "",
        "sexName": "",
        "genderId": "",
        "relationshipToPatientId": "",
        "relationshipToPatientName": "",
        "statusId": "",
        "statusName": "",
        "relativeAge": "",
        "relativeAgeEnd": "",
        "familyMemberId": "",
        "removeFamilyMember": false,
        "createdOnClient": false,
        "conditions": [
          ""
        ],
        "changes": []
      }
    ],
    "familyHistoryNotes": "",
    "familyStatusNotes": ""
  },
  "socialHistory": {
    "smokingHistory": {
      "smokingTobaccoStatus": "",
      "smokingTobaccoTypes": [],
      "tobaccoUse": "",
      "smokingTobaccoQuitDate": "",
      "showSmokingTobaccoQuitDate": false
    },
    "smokelessHistory": {
      "smokelessTobaccoStatus": "",
      "smokelessTobaccoTypes": [],
      "smokelessQuitDate": "",
      "showSmokelessTobaccoQuitDate": false
    },
    "alcoholHistory": {
      "alcoholUse": "",
      "alcoholAmount": "",
      "alcoholUnit": ""
    },
    "socialHistoryNotes": "",
    "isProxy": false
  },
  "isShareEverywhere": false
} as const;

// /api/immunizations/loadimmunizations
export const loadImmunizations = {
  "organizationImmunizationList": [
    {
      "organization": {
        "organizationId": "",
        "organizationName": "",
        "logoUrl": "",
        "isLocal": false,
        "isSSO": false,
        "incompleteH2GSetup": false,
        "address": [
          ""
        ],
        "linkType": 0,
        "currentlyLoadingData": false,
        "errorLoadingData": false,
        "hasValidRefreshToken": false,
        "shouldRemindForUpdate": false,
        "showInRefreshBanner": false,
        "disclaimerOverride": false,
        "isMyChartCentral": false
      },
      "orgImmunizations": [
        {
          "id": "",
          "name": "",
          "formattedAdministeredDates": [
            ""
          ]
        }
      ],
      "showViewDetailsLink": false
    }
  ],
  "showPersonalNotes": false,
  "immunizationsUrl": ""
} as const;

// /api/item-feed/fetchitemfeed
export const fetchItemFeed = {
  "singleItemFeedViewModels": [
    {
      "eptId": "",
      "displayName": "",
      "photoUrl": "",
      "tabColor": 0,
      "zeroStateIconKey": "",
      "isSelected": false,
      "feedItems": [
        {
          "phone": "",
          "smsActive": false,
          "allTextEnabled": false,
          "email": "",
          "allEmailEnabled": false,
          "canEditInfo": false,
          "displayText": "",
          "type": "",
          "defaultType": "",
          "groupCount": 0,
          "priority": 0,
          "priorityInstant": 0,
          "iconKey": "",
          "subiconKey": "",
          "shouldShowWatermark": false,
          "primaryAction": {
            "uriId": "",
            "uri": "",
            "uriType": 0,
            "uriDisplayText": "",
            "uriAccessibleText": "",
            "uriIconKey": "",
            "isHidden": false
          },
          "secondaryAction": {
            "uriId": "",
            "uri": "",
            "uriType": 0,
            "uriDisplayText": "",
            "uriAccessibleText": "",
            "uriIconKey": "",
            "isHidden": false
          },
          "tertiaryAction": {
            "uriId": "",
            "uriType": 0,
            "uriDisplayText": "",
            "uriAccessibleText": "",
            "uriIconKey": "",
            "isHidden": false
          },
          "defaultAction": {
            "uriId": "",
            "uri": "",
            "uriType": 0,
            "uriDisplayText": "",
            "uriAccessibleText": "",
            "uriIconKey": "",
            "isHidden": false
          },
          "identifier": "",
          "topicId": 0,
          "isH2GEnabled": false
        }
      ]
    }
  ],
  "linkedAccountsViewModel": {
    "externalAlertWidget": {
      "hasAlerts": false,
      "isLoadingFailed": false,
      "patientIndex": 0,
      "linkType": 0,
      "canAccessManageMyAccounts": false,
      "skipSignup": false,
      "isWaitingForResponse": false
    },
    "externalAlertsList": [],
    "noActionCommunityList": [],
    "inActiveCommunityList": [
      {
        "organization": {
          "organizationId": "",
          "hasChildOrgs": false,
          "organizationName": "",
          "isLocal": false,
          "logoUrl": "",
          "address": [
            ""
          ],
          "isSSO": false,
          "incompleteH2GSetup": false,
          "isGeneric": false,
          "payerOrgDetails": {
            "isPayerOnly": false,
            "isPayvider": false,
            "isPayer": false,
            "isPayerLicensedForMyChart": false,
            "payerChildWebsiteName": "",
            "payerDXO": "",
            "payerCvgLogo": "",
            "payerCvgToken": "",
            "payerCvgName": ""
          },
          "isMyChartCentral": false,
          "isSameOrganization": false
        },
        "payerOrgDetails": {
          "isPayerOnly": false,
          "isPayvider": false,
          "isPayer": false,
          "isPayerLicensedForMyChart": false,
          "payerChildWebsiteName": "",
          "payerCvgLogo": "",
          "payerCvgToken": "",
          "payerCvgName": "",
          "payerCvgLogoMagicId": ""
        },
        "userMyChartStatus": 0,
        "isSignupAllowed": false,
        "hasCrossOrgVideoVisit": false
      }
    ],
    "subjectName": "",
    "isNonPatient": false
  }
} as const;

// /api/letters/getletterslist
export const getLettersList = {
  "letters": [
    {
      "dateISO": "",
      "viewed": false,
      "hnoId": "",
      "csn": "",
      "reason": "",
      "empId": ""
    }
  ],
  "users": {
    "*": {
      "empId": "",
      "name": "",
      "photoUrl": ""
    }
  },
  "departments": {}
} as const;

// /api/medicaladvicerequests/getmedicaladvicerequestrecipients
export const getMedicalAdviceRequestRecipients = [
  {
    "recipientType": 0,
    "pcpTypeDisplayName": "",
    "displayName": "",
    "specialty": "",
    "userId": "",
    "departmentId": "",
    "poolId": "",
    "oocContext": 0,
    "photoUrl": "",
    "providerId": "",
    "organizationId": ""
  }
] as const;

// /api/medicaladvicerequests/getsubtopics
export const getSubTopics = {
  "topicList": [
    {
      "displayName": "",
      "value": ""
    }
  ],
  "organizationId": ""
} as const;

// /api/medications/loadmedicationspage
export const loadMedicationsPage = {
  "communityMembers": [
    {
      "context": 0,
      "isPossiblyFiltered": false,
      "medicationsVerified": false,
      "showPreviousTakingValues": false,
      "isExternal": false,
      "organization": {
        "organizationId": "",
        "organizationName": "",
        "logoUrl": "",
        "isLocal": false,
        "isSSO": false,
        "incompleteH2GSetup": false,
        "address": [
          ""
        ],
        "linkType": 0,
        "currentlyLoadingData": false,
        "errorLoadingData": false,
        "hasValidRefreshToken": false,
        "shouldRemindForUpdate": false,
        "showInRefreshBanner": false,
        "disclaimerOverride": false,
        "isMyChartCentral": false
      },
      "prescriptionList": {
        "prescriptions": [
          {
            "target": "",
            "isSigRTL": false,
            "isTranslationFromOrderRTL": false,
            "dateDisplayKey": "",
            "dateToDisplay": "",
            "prescriptionNumber": "",
            "hasFutureStartDate": false,
            "authorizingProvider": {
              "type": 0,
              "hasPhotoOnBlob": false,
              "id": "",
              "name": ""
            },
            "orderingProvider": {
              "type": 0,
              "hasPhotoOnBlob": false,
              "id": "",
              "name": ""
            },
            "providerDisplayKey": "",
            "showProviderInMedsCard": false,
            "drawProviderDetailsLink": false,
            "isSelected": false,
            "classList": [
              ""
            ],
            "isPatientReported": false,
            "showPrescriptionCardBottomDetails": false,
            "showPrescriptionCardBottom": false,
            "showDeleteButton": false,
            "showRefillButton": false,
            "showRefillStatus": false,
            "showWaitingForInsuranceAuth": false,
            "showOrderLevelStatus": false,
            "showBannerMessage": false,
            "showDuplicateWarning": false,
            "showHomeHealthPendingUpdateWarning": false,
            "isAnticoagulationMed": false,
            "isFrequencyPRN": false,
            "criticalMedMessage": "",
            "showSig": false,
            "showPendingUndoDeleteButton": false,
            "showPendingUndoAddButton": false,
            "disableValidation": false,
            "prescriptionListType": 0,
            "organization": {
              "organizationId": "",
              "organizationName": "",
              "logoUrl": "",
              "isLocal": false,
              "isSSO": false,
              "incompleteH2GSetup": false,
              "address": [
                ""
              ],
              "linkType": 0,
              "currentlyLoadingData": false,
              "errorLoadingData": false,
              "hasValidRefreshToken": false,
              "shouldRemindForUpdate": false,
              "showInRefreshBanner": false,
              "disclaimerOverride": false,
              "isMyChartCentral": false
            },
            "hasPrescriptionColDetail": false,
            "hasRefillColDetail": false,
            "hasPharmacyColDetail": false,
            "showDrivingDirections": false,
            "showMessagePharmacyAction": false,
            "showCostDetails": false,
            "showPayButton": false,
            "highlightMedIsHidden": false,
            "proxiesWhoCantAccessConfMeds": [],
            "showProxiesWhoCantAccessList": false,
            "showOutpatientPauseWarning": false,
            "outpatientPauseSummary": "",
            "outpatientPauseExtraText": "",
            "outpatientPauseDupMismatchType": 0,
            "refillDetails": {
              "writtenDispenseQuantity": "",
              "writtenDispenseUnit": "",
              "writtenDispenseAmount": "",
              "daySupply": "",
              "nextDispenseDate": "",
              "owningPharmacy": {
                "id": "",
                "name": "",
                "isIntegrated": false,
                "phoneNumber": "",
                "formattedAddress": [
                  ""
                ],
                "hours": [],
                "supportedDeliveryMethods": [
                  {
                    "name": "",
                    "type": 0,
                    "isDeliveryAddressRequired": false,
                    "behavesLikeType": 0,
                    "paymentMethods": [
                      0
                    ],
                    "deliveryFee": {
                      "price": 0,
                      "tax": 0,
                      "totalDue": 0
                    }
                  }
                ],
                "departmentID": "",
                "hasCreditCardPayments": false,
                "showDrivingDirections": false,
                "isPreferred": false,
                "isPatientMessagingEnabled": false
              },
              "lastDispense": {
                "dispenseQuantity": "",
                "dispenseUnit": "",
                "dispenseAmount": "",
                "dispenseDate": "",
                "amountDue": 0,
                "workRequestFee": 0,
                "workRequestFeeDue": 0,
                "isPaymentValidForDeliveryMethod": false,
                "isRxReady": false,
                "costDetails": {
                  "copay": 0,
                  "formattedCopay": "",
                  "isCopayPending": false,
                  "isBilledToAccount": false,
                  "paymentCards": [],
                  "hasPaymentCard": false
                },
                "dispenseType": 0,
                "delivery": {
                  "shipmentTrackingInfo": [],
                  "formattedAddress": [],
                  "formattedShipDate": ""
                }
              },
              "refillButtonHoverCode": "",
              "refillButtonStatus": 0,
              "refillsRemainingKey": "",
              "refillExpirationDate": "",
              "hasRefillsRemaining": false,
              "refillsRemaining": "",
              "isRefillable": false,
              "refillWarningCode": "",
              "arePharmaciesAvailableForRefill": false,
              "refillStatus": 0,
              "scheduledFillDate": "",
              "externalFillRequestDate": "",
              "showLastDispenseQuantity": false,
              "rxFlags": [],
              "costDetails": {
                "copay": 0,
                "formattedCopay": "",
                "isCopayPending": false,
                "isBilledToAccount": false,
                "paymentCards": [],
                "hasPaymentCard": false
              },
              "currentFillDat": "",
              "doesWorkRequestContainHiddenMed": false
            },
            "formattedDateNoted": "",
            "startDate": "",
            "sig": "",
            "sigTranslationFromOrder": "",
            "lastUpdateInstant": "",
            "id": "",
            "name": "",
            "patientFriendlyName": {
              "text": "",
              "caption": "",
              "captionType": ""
            },
            "iconPath": "",
            "contentLinkURL": "",
            "pendingUpdateType": 0,
            "isPendingUpdate": false,
            "varianceReason": {
              "comment": "",
              "epic.Core.Data.ICommentable.CommentClientEditable": false
            },
            "varianceComment": "",
            "previousTakingDiffSig": "",
            "isPreviousTakingDiffSigRTL": false,
            "previousTakingDiffSigCSN": "",
            "previousTakingDiffSigInstant": "",
            "isClinicReported": false
          }
        ],
        "isPossiblyFiltered": false,
        "medicationsVerified": false,
        "showPreviousTakingValues": false,
        "previousTakingValuesDate": "",
        "pickups": [],
        "deliveries": [],
        "inProgressWorkRequests": [],
        "showNotificationBanners": false,
        "organization": {
          "organizationId": "",
          "organizationName": "",
          "logoUrl": "",
          "isLocal": false,
          "isSSO": false,
          "incompleteH2GSetup": false,
          "address": [
            ""
          ],
          "linkType": 0,
          "currentlyLoadingData": false,
          "errorLoadingData": false,
          "hasValidRefreshToken": false,
          "shouldRemindForUpdate": false,
          "showInRefreshBanner": false,
          "disclaimerOverride": false,
          "isMyChartCentral": false
        },
        "showFilteredWarning": false,
        "showRefillButton": false,
        "showRefillDisclaimer": false,
        "onHealthSummaryPage": false,
        "loadingOrgNames": "",
        "hasOrgsLoading": false,
        "errorOrgNames": "",
        "hasOrgsWithErrors": false,
        "manualOrgNames": "",
        "hasOrgsManual": false,
        "showPrescriptionListWithTwoColumns": false,
        "showFreeTextPrescriptionInput": false,
        "showPrescriptionList": false,
        "enableDummyValidationCheckbox": false,
        "showDxrRefreshBanner": false,
        "showDxrBannerAction": false,
        "pretextStringKey": "",
        "showManagePharmacyLink": false,
        "numRefillsDueSoon": 0
      },
      "showLoadingIndicator": false,
      "showAddMedicationBox": false,
      "showCommunityMemberOnInitialLoad": false,
      "showPersonalNotes": false,
      "requiresLoading": false,
      "showPrescriptionListWithTwoColumns": false,
      "enableSelectionMode": false,
      "useRxNormForSearch": false,
      "alwaysShowSearchMore": false,
      "showRespondByPreferences": false,
      "showMessageViewerOptions": false,
      "allowFreeTextPharmacy": false,
      "allowPickUpDateTimeInput": false,
      "allowMedsRefill": false,
      "areMedsPaidByPatient": false,
      "showEstimatedRxCost": false
    }
  ],
  "showPatientAdmittedBanner": false,
  "isProxyView": false,
  "getPatientFirstName": "",
  "enableSelectionMode": false,
  "hostedInIFrame": false,
  "backToContextSet": false,
  "medSettings": {
    "useRxNormForSearch": false,
    "alwaysShowSearchMore": false,
    "defaults": [],
    "dateOfBirth": "",
    "searchMethod": 0,
    "isMedAdherenceFeatureEnabled": false,
    "medicationTakingSettings": {
      "reasonsForTakingDifferently": [],
      "reasonsForNotTaking": []
    }
  },
  "medicationsUrl": ""
} as const;

// /api/past-results/getmultiplehistoricalresultcomponents
export const getMultipleHistoricalResultComponents = {
  "historicalResults": {
    "*": {
      "oldestResultISO": "",
      "hideGraph": false,
      "showAbnormalFlag": false,
      "historicalResultData": [
        {
          "value": "",
          "isValueRtf": false,
          "numericValue": 0,
          "referenceRange": {
            "low": 0,
            "high": 0,
            "displayLow": "",
            "displayHigh": "",
            "lowerBoundExclusive": false,
            "upperBoundExclusive": false,
            "formattedReferenceRange": ""
          },
          "abnormalFlagCategoryValue": "",
          "dateISO": ""
        }
      ],
      "componentID": "",
      "name": "",
      "commonName": "",
      "units": ""
    }
  },
  "orderedComponentIDs": [
    ""
  ],
  "reportID": "",
  "shouldShowBedsideActiveView": false
} as const;

// /api/personalinformation/getrelationships
export const getRelationships = {
  "isViewOnly": false,
  "hideEmergencyContacts": false,
  "contacts": [
    {
      "id": "",
      "formattedName": "",
      "relationToPatient": {
        "name": "",
        "labelText": "",
        "isInactive": false
      },
      "isPrimaryContact": false,
      "isLinkedToOtherPatient": false,
      "isHCA": false,
      "isAddressLinkedToPatient": false,
      "contactInformation": {
        "address": {
          "street": "",
          "city": "",
          "county": {
            "number": "",
            "title": "",
            "isInactive": false
          },
          "state": {
            "number": "",
            "title": "",
            "abbreviation": "",
            "isInactive": false
          },
          "zip": "",
          "country": {
            "number": "",
            "title": "",
            "isInactive": false
          },
          "houseNumber": "",
          "district": {
            "number": "",
            "abbreviation": "",
            "isInactive": false
          },
          "formattedValues": [
            ""
          ],
          "allowArbitraryInput": false,
          "allowDefaults": false
        },
        "emailAddress": "",
        "phoneNumbers": [
          {
            "phoneNumber": "",
            "type": ""
          }
        ]
      },
      "savedSuccessfully": false,
      "isPending": false,
      "isVRK": false
    }
  ],
  "relationToPatientChoices": [
    {
      "name": "",
      "labelText": "",
      "isInactive": false
    }
  ],
  "requiredFields": [],
  "vrkFields": [],
  "hasEndOfLifePageMnemonic": false
} as const;

// /api/questionnaire/getquestionnairelist
export const getQuestionnaireList = {
  "assignedQuestionnaires": [
    {
      "dueDateISO": "",
      "apptDateISO": "",
      "isHistory": false,
      "seriesData": {
        "seriesName": "",
        "pastResponses": [
          {
            "filedDateISO": "",
            "filedTimeISO": "",
            "timeSinceFiled": 0,
            "filedDateFormatted": "",
            "filedTimeFormatted": "",
            "rootHqaID": "",
            "answeringUser": "",
            "viewingPastResponsesNotAllowed": false
          }
        ],
        "isSeriesForSurgery": false,
        "surgeryData": {
          "provider": "",
          "procedureName": "",
          "procedureDateISO": "",
          "laterality": ""
        },
        "assigningEncounterIdentifier": "",
        "isSeriesForToDo": false
      },
      "hxData": {
        "hxContext": "",
        "hxContextID": ""
      },
      "displayNameOverride": "",
      "isTravelScreening": false,
      "isProxyAccessing": false,
      "context": {
        "contextType": 0,
        "contextIdentifier": "",
        "extraContextInfo": {
          "ltkID": "",
          "ltkInstant": "",
          "larID": "",
          "cjnID": "",
          "isPreadmission": false,
          "rshID": ""
        }
      },
      "questionnaire": {
        "type": 0,
        "filterType": "",
        "isContextSpecific": false,
        "preText": "",
        "postText": "",
        "isPreTextSmartText": false,
        "isPostTextSmartText": false,
        "status": 0,
        "rootName": "",
        "id": "",
        "name": ""
      }
    }
  ],
  "optionalQuestionnaires": [
    {
      "description": "",
      "disablePastResponse": false,
      "context": {
        "contextType": 0,
        "contextIdentifier": "",
        "extraContextInfo": {
          "ltkID": "",
          "ltkInstant": "",
          "larID": "",
          "cjnID": "",
          "isPreadmission": false,
          "rshID": "",
          "from": ""
        }
      },
      "questionnaire": {
        "type": 0,
        "isContextSpecific": false,
        "preText": "",
        "postText": "",
        "isPreTextSmartText": false,
        "isPostTextSmartText": false,
        "status": 0,
        "rootName": "",
        "id": "",
        "name": ""
      }
    }
  ],
  "questionnaireContextLists": [
    {
      "listContext": {
        "contextType": 0,
        "contextIdentifier": "",
        "extraContextInfo": {
          "ltkID": "",
          "ltkInstant": "",
          "larID": "",
          "cjnID": "",
          "isPreadmission": false,
          "rshID": ""
        }
      },
      "assignedQuestionnaires": [
        {
          "dueDateISO": "",
          "apptDateISO": "",
          "isHistory": false,
          "seriesData": {
            "seriesName": "",
            "pastResponses": [
              {
                "filedDateISO": "",
                "filedTimeISO": "",
                "timeSinceFiled": 0,
                "filedDateFormatted": "",
                "filedTimeFormatted": "",
                "rootHqaID": "",
                "answeringUser": "",
                "viewingPastResponsesNotAllowed": false
              }
            ],
            "isSeriesForSurgery": false,
            "surgeryData": {
              "provider": "",
              "procedureName": "",
              "procedureDateISO": "",
              "laterality": ""
            },
            "assigningEncounterIdentifier": "",
            "isSeriesForToDo": false
          },
          "hxData": {
            "hxContext": "",
            "hxContextID": ""
          },
          "displayNameOverride": "",
          "isTravelScreening": false,
          "isProxyAccessing": false,
          "context": {
            "contextType": 0,
            "contextIdentifier": "",
            "extraContextInfo": {
              "ltkID": "",
              "ltkInstant": "",
              "larID": "",
              "cjnID": "",
              "isPreadmission": false,
              "rshID": ""
            }
          },
          "questionnaire": {
            "type": 0,
            "filterType": "",
            "isContextSpecific": false,
            "preText": "",
            "postText": "",
            "isPreTextSmartText": false,
            "isPostTextSmartText": false,
            "status": 0,
            "rootName": "",
            "id": "",
            "name": ""
          }
        }
      ],
      "index": 0
    }
  ],
  "completedQuestionnaires": [],
  "showSeriesText": false,
  "showBackButton": false,
  "callingApp": 0,
  "showPretext": false,
  "messageQnrExpired": false,
  "sourceActivity": 0
} as const;

// /api/referrals/listreferrals
export const listReferrals = {
  "referralList": [
    {
      "internalId": "",
      "externalId": "",
      "status": "",
      "statusString": "",
      "creationDate": "",
      "dte": 0,
      "referredToProviderName": "",
      "referredByProviderName": "",
      "referredToFacility": "",
      "start": "",
      "end": ""
    }
  ],
  "canSendMessage": false,
  "canSeeAuthorizations": false,
  "shouldRedirect": false
} as const;

// /api/release-of-information/getehietemplates
export const getEhiETemplates = {
  "isNoBuildEhie": false,
  "existingEHIE": false,
  "ehieTemplates": [
    {
      "description": "",
      "hideAdditionalComments": false,
      "name": "",
      "id": ""
    }
  ],
  "__Status": "",
  "__UpdateableSettings": {
    "maxThrottleConnections": 0,
    "connectionReleaseDelay": 0,
    "virtualQueueLoadThreshold": 0,
    "virtualQueuePopDelay": 0,
    "virtualQueueSize": 0,
    "isVirtualQueueEnabled": false,
    "lastDynamicSettingsUpdate": {
      "CredentialSettings": "",
      "LicenseSettings": "",
      "MyChartCentralSettings": "",
      "ServerStatusSettings": ""
    }
  }
} as const;

// /api/report-content/loadreportcontent
export const loadReportContent = {
  "reportContent": "",
  "reportCss": "",
  "baseFontSize": 0,
  "stylesheets": [
    ""
  ]
} as const;

// /api/test-results/getdetails
export const testResultDetails = {
  "orderName": "",
  "key": "",
  "results": [
    {
      "name": "",
      "key": "",
      "showName": false,
      "showDetails": false,
      "orderMetadata": {
        "orderProviderName": "",
        "readingProviderName": "",
        "resultTimestampDisplay": "",
        "prioritizedInstantISO": "",
        "prioritizedInstantDisplay": "",
        "latestUpdateInstantISO": "",
        "collectionTimestampsDisplay": "",
        "specimensDisplay": "",
        "resultStatus": "",
        "resultingLab": {
          "name": "",
          "address": [
            ""
          ],
          "phoneNumber": "",
          "labDirector": "",
          "cliaNumber": "",
          "accreditationType": ""
        },
        "resultType": "",
        "read": "",
        "associatedDiagnoses": [
          ""
        ]
      },
      "resultComponents": [
        {
          "componentInfo": {
            "componentID": "",
            "name": "",
            "commonName": "",
            "units": ""
          },
          "componentResultInfo": {
            "value": "",
            "isValueRtf": false,
            "numericValue": 0,
            "referenceRange": {
              "low": 0,
              "high": 0,
              "displayLow": "",
              "displayHigh": "",
              "lowerBoundExclusive": false,
              "upperBoundExclusive": false,
              "formattedReferenceRange": ""
            },
            "abnormalFlagCategoryValue": ""
          },
          "componentComments": {
            "isRTF": false,
            "hasContent": false,
            "contentAsString": "",
            "contentAsHtml": ""
          }
        }
      ],
      "studyResult": {
        "narrative": {
          "isRTF": false,
          "hasContent": false,
          "contentAsString": "",
          "contentAsHtml": "",
          "signingInstantTimestamp": ""
        },
        "impression": {
          "isRTF": false,
          "hasContent": false,
          "contentAsString": "",
          "contentAsHtml": "",
          "signingInstantTimestamp": ""
        },
        "combinedRTFNarrativeImpression": {
          "isRTF": false,
          "hasContent": false,
          "contentAsString": "",
          "contentAsHtml": "",
          "signingInstantTimestamp": ""
        },
        "addenda": [],
        "isFullResultText": false,
        "transcriptions": [],
        "ecgDiagnosis": [],
        "hasStudyContent": false
      },
      "shouldHideHistoricalData": false,
      "resultNote": {
        "isRTF": false,
        "hasContent": false,
        "contentAsString": "",
        "contentAsHtml": "",
        "signingInstantTimestamp": ""
      },
      "hiddenProxies": "",
      "reportDetails": {
        "isDownloadablePDFReport": false,
        "reportID": "",
        "openRemotely": false,
        "reportContext": "",
        "reportVars": {
          "ordId": "",
          "ordDat": ""
        }
      },
      "scans": [],
      "imageStudies": [],
      "indicators": [],
      "geneticProfileLink": "",
      "shareEverywhereLogin": false,
      "showProviderNotReviewed": false,
      "providerComments": [],
      "resultLetter": {
        "isRTF": false,
        "hasContent": false,
        "contentAsString": "",
        "contentAsHtml": "",
        "signingInstantTimestamp": ""
      },
      "warningType": "",
      "warningMessage": "",
      "variants": [],
      "tooManyVariants": false,
      "hasComment": false,
      "hasAllDetails": false,
      "isAbnormal": false,
      "baseSingleMessageUrl": "",
      "fullMultipleMessagesUrl": "",
      "relatedConversationIds": []
    }
  ],
  "orderLimitReached": false,
  "ordersDeduplicated": false,
  "isEnhancedAskAQuestionActive": false,
  "hideEncInfo": false
} as const;

// /api/test-results/getlist
export const testResultList = {
  "areResultsFullyLoaded": false,
  "isGroupingFullyLoaded": false,
  "groupBy": "",
  "newResultGroups": [
    {
      "key": "",
      "contactType": "",
      "resultList": [
        ""
      ],
      "isInpatient": false,
      "isEDVisit": false,
      "isCurrentAdmission": false,
      "formattedAdmitDate": "",
      "formattedDischargeDate": "",
      "visitProviderID": "",
      "organizationID": "",
      "sortDate": "",
      "admitInstant": {
        "instantISO": "",
        "includesTime": false
      },
      "dischargeInstant": {
        "instantISO": "",
        "includesTime": false
      },
      "formattedDate": "",
      "isLargeGroup": false
    }
  ],
  "organizationLoadMoreInfo": {},
  "newResults": {
    "*": {
      "name": "",
      "key": "",
      "showName": false,
      "showDetails": false,
      "orderMetadata": {
        "orderProviderName": "",
        "authorizingProviderName": "",
        "authorizingProviderID": "",
        "prioritizedInstantISO": "",
        "prioritizedInstantDisplay": "",
        "resultType": "",
        "read": ""
      },
      "resultComponents": [],
      "shouldHideHistoricalData": false,
      "scans": [],
      "shareEverywhereLogin": false,
      "showProviderNotReviewed": false,
      "providerComments": [],
      "tooManyVariants": false,
      "hasComment": false,
      "hasAllDetails": false,
      "isAbnormal": false
    }
  },
  "newProviderPhotoInfo": {
    "*": {
      "name": "",
      "empId": "",
      "remoteEncrypted": false,
      "photoUrl": "",
      "providerId": "",
      "organizationId": ""
    }
  },
  "newComments": {}
} as const;

// /api/track-my-health/getflowsheetreadings
export const getFlowsheetReadings = {
  "flowsheet": {
    "episodeId": "",
    "templateId": "",
    "name": "",
    "entryType": "",
    "entryMode": "",
    "status": "",
    "startDateIso": "",
    "endDateIso": "",
    "instructions": "",
    "hasMoreData": false,
    "hasEpisodeData": false,
    "rowGroups": [
      {
        "id": "",
        "name": "",
        "rowIds": [
          ""
        ]
      }
    ],
    "rows": [
      {
        "id": "",
        "name": "",
        "rowType": "",
        "valueType": "",
        "decimalPlaces": 0
      }
    ],
    "readings": [
      {
        "id": "",
        "fsdId": "",
        "rowId": "",
        "valueType": "",
        "entryType": "",
        "instantTakenIso": "",
        "isAbnormal": false,
        "documentationSource": "",
        "stringValue": "",
        "dataType": "",
        "line": 0,
        "decimalPlaces": 0,
        "timeZone": "",
        "sourceRowId": ""
      }
    ]
  },
  "userSettings": {
    "isAdmitted": false,
    "isH2GSession": false,
    "isMOContext": false,
    "isDataTileContext": false,
    "isProxyContext": false,
    "myChartPatientId": "",
    "myChartPatientName": "",
    "myChartUserId": "",
    "myChartUserName": "",
    "devicePlatform": "",
    "healthConnectAvailable": "",
    "moVersionSupportsBluetooth": false
  }
} as const;

// /api/track-my-health/getflowsheets
export const getFlowsheets = {
  "flowsheets": [
    {
      "episodeId": "",
      "templateId": "",
      "name": "",
      "entryType": "",
      "entryMode": "",
      "status": "",
      "startDateIso": "",
      "endDateIso": "",
      "instructions": "",
      "hasMoreData": false,
      "hasEpisodeData": false,
      "rowGroups": [
        {
          "id": "",
          "name": "",
          "rowIds": [
            ""
          ]
        }
      ],
      "rows": [
        {
          "id": "",
          "name": "",
          "rowType": "",
          "valueType": "",
          "decimalPlaces": 0
        }
      ],
      "readings": []
    }
  ],
  "userSettings": {
    "isAdmitted": false,
    "isH2GSession": false,
    "isMOContext": false,
    "isDataTileContext": false,
    "isProxyContext": false,
    "myChartPatientId": "",
    "myChartPatientName": "",
    "myChartUserId": "",
    "myChartUserName": "",
    "devicePlatform": "",
    "healthConnectAvailable": "",
    "moVersionSupportsBluetooth": false
  }
} as const;

// /api/upcoming-orders/getupcomingorders
export const getUpcomingOrders = {
  "orderGroupList": {},
  "orderList": {},
  "providerList": {},
  "upcomingOrdersSettings": {
    "canHideOrUnhideReminders": false
  }
} as const;

// /api/visit-notes/getvisitnotes
export const getVisitNotes = {
  "lrpID": "",
  "depPhoneNumber": "",
  "isAtLeastOneNoteSensitive": false,
  "noteList": [
    {
      "hnoID": "",
      "hnoDAT": "",
      "displayName": "",
      "iso": "",
      "isAddendum": false,
      "provider": {
        "name": "",
        "hasPhotoOnBlob": false,
        "magicID": ""
      },
      "isNoteSensitive": false,
      "attachments": []
    }
  ]
} as const;

// /billing/details/getstatementlist
export const getStatementList = {
  "Success": false,
  "DataStatement": {
    "StatementList": [
      {
        "Show": false,
        "Date": 0,
        "DayOfMonth": 0,
        "Month": 0,
        "Year": 0,
        "DateDisplay": "",
        "Description": "",
        "SubText": "",
        "LinkText": "",
        "LinkDescription": "",
        "IsRead": false,
        "ImagePath": "",
        "Token": "",
        "IsPaperless": false,
        "PrintID": "",
        "StatementAmountDisplay": "",
        "IsEB": false,
        "Format": 0,
        "IsDetailBill": false,
        "BillingSystem": 0,
        "EncBillingSystem": "",
        "RecordID": "",
        "ServiceDateStart": null,
        "ServiceDateEnd": null,
        "URLStatement": null
      }
    ],
    "HasUnread": false,
    "HasRead": false,
    "ShowAll": false,
    "IsPaperless": false,
    "PaperlessStatus": 0,
    "ShowPaperlessSignup": false,
    "ShowPaperlessCancel": false,
    "URLPaperlessBilling": "",
    "IsPaperlessAllowedForSA": false,
    "IsDetailBillModel": false,
    "noStatementsString": "",
    "allReadString": "",
    "loadMoreString": ""
  },
  "DataDetailBill": {
    "StatementList": [
      {
        "Show": false,
        "Date": 0,
        "DayOfMonth": 0,
        "Month": 0,
        "Year": 0,
        "DateDisplay": "",
        "Description": "",
        "SubText": "",
        "LinkText": "",
        "LinkDescription": "",
        "IsRead": false,
        "ImagePath": "",
        "Token": "",
        "IsPaperless": false,
        "PrintID": "",
        "StatementAmountDisplay": "",
        "IsEB": false,
        "Format": 0,
        "IsDetailBill": false,
        "BillingSystem": 0,
        "EncBillingSystem": "",
        "RecordID": "",
        "ServiceDateStart": null,
        "ServiceDateEnd": null,
        "URLStatement": null
      }
    ],
    "HasUnread": false,
    "HasRead": false,
    "ShowAll": false,
    "IsPaperless": false,
    "PaperlessStatus": 0,
    "ShowPaperlessSignup": false,
    "ShowPaperlessCancel": false,
    "URLPaperlessBilling": null,
    "IsPaperlessAllowedForSA": false,
    "IsDetailBillModel": false,
    "noStatementsString": "",
    "allReadString": "",
    "loadMoreString": ""
  }
} as const;

// /billing/details/getvisits
export const billingGetVisits = {
  "Success": false,
  "Data": {
    "VisitList": [],
    "VisitListAmount": "",
    "BadDebtVisitList": [],
    "BadDebtVisitListAmount": "",
    "PaymentPlanVisitList": [],
    "PaymentPlanVisitListAmount": "",
    "PaymentPlanVisitListAutoPayAmount": null,
    "PaymentPlanVisitListScheduledDate": null,
    "EstimatedPaymentPlanBalance": null,
    "PaymentPlanVisitListPostResolutionAmount": "",
    "NotPaymentPlanVisitList": [],
    "NotPaymentPlanVisitListAmount": "",
    "AdvanceBillVisitList": [],
    "AdvanceBillVisitListAmount": "",
    "InformationalVisitList": [],
    "NoBalanceVisitList": [],
    "AdjustmentVisitList": [],
    "AdjustmentVisitListAmount": "",
    "VisitAutoPayVisitList": [],
    "VisitAutoPayVisitListAmount": "",
    "UnifiedVisitList": [
      {
        "GroupType": 0,
        "Index": 0,
        "BillingSystem": 0,
        "IsSBO": false,
        "BillingSystemDisplay": "",
        "AdjustmentsOnly": false,
        "DateRangeDisplay": null,
        "StartDate": 0,
        "StartDayOfMonth": 0,
        "StartMonth": 0,
        "StartYear": 0,
        "StartDateDisplay": "",
        "StartDateAccessibleText": "",
        "Description": "",
        "Patient": "",
        "Provider": "",
        "ProviderId": null,
        "HospitalAccountDisplay": "",
        "HospitalAccountId": "",
        "SuppressDayFromDate": false,
        "CanAddToPaymentPlan": false,
        "PrimaryPayer": "",
        "IsLTCSeries": false,
        "ChargeAmount": "",
        "SurchargeAmount": null,
        "TaxOrSurcharge": 0,
        "InsuranceAmountDue": "",
        "InsuranceAmountDueRaw": 0,
        "SelfAmountDue": "",
        "SelfAmountDueRaw": 0,
        "IsPatientNotResponsible": false,
        "PatientNotResponsibleYet": false,
        "InsurancePaymentAmount": "",
        "InsuranceEstimatedPaymentAmount": null,
        "SelfPaymentAmount": "",
        "SelfAdjustmentAmount": null,
        "SelfDiscountAmount": null,
        "ContestedChargeAmount": null,
        "ContestedPaymentAmount": null,
        "ShowInsurancePendingHelp": false,
        "ShowInsuranceCoveredHelp": false,
        "SelfPaymentPlanAmountDue": null,
        "SelfPaymentPlanAmountDueRaw": 0,
        "SuppressProcedureAmount": false,
        "AdjustmentSuppressionSetting": 0,
        "IsExpanded": false,
        "AlwaysShowDetails": false,
        "BlockExpanding": false,
        "ProcedureList": [
          {
            "BillingSystem": 0,
            "Description": "",
            "Amount": "",
            "PaymentList": null,
            "InsuranceAmountDue": null,
            "SelfAmountDue": "",
            "HasAmountDue": false,
            "SelfBadDebtAmount": null,
            "HasBadDebtAmount": false,
            "AdjustmentsOnly": false,
            "IsContested": false
          }
        ],
        "ProcedureGroupList": [
          {
            "VisitIndex": 0,
            "VisitGroupType": 0,
            "Description": null,
            "Amount": "",
            "ProcedureList": null,
            "PaymentList": [
              {
                "ID": null,
                "ElementID": null,
                "Index": null,
                "DayOfMonth": 0,
                "Month": 0,
                "Year": 0,
                "FormattedDateDisplay": null,
                "Description": "",
                "SubText": null,
                "HtmlSubText": null,
                "PaymentAmountDisplay": "",
                "UndistributedAmountDisplay": null,
                "CoverageInfo": null,
                "Receipt": null,
                "IsBadDebtAdj": false,
                "IsWriteOffAdj": false,
                "IsSurchargeAdj": false,
                "CanEdit": false,
                "EditPaymentOptions": null,
                "CanCancel": false,
                "CancelCommandOptions": null,
                "ConsentDocument": null,
                "ViewConsentOptions": null,
                "IsCardExpiringSoon": false,
                "HasCardExpired": false
              }
            ],
            "EstPlanPaymentList": [],
            "HasEstPlanList": false,
            "IsPaymentsOnly": false,
            "HasPaymentsTowardsEstimates": false,
            "HasContestedProcedures": false,
            "IsExpanded": false,
            "AlwaysShowDetails": false
          }
        ],
        "CoverageInfoList": [
          {
            "CoverageName": "",
            "Billed": "",
            "Covered": "",
            "PendingInsurance": null,
            "RemainingResponsibility": "",
            "Copay": "",
            "Deductible": null,
            "Coinsurance": null,
            "NotCovered": null,
            "Benefits": [
              {
                "Name": "",
                "Amount": ""
              }
            ],
            "ShowInsuranceCoveredHelp": false,
            "ShowInsurancePendingHelp": false
          }
        ],
        "ShowCoverageHelp": false,
        "VisitAutoPay": null,
        "ShowVisitAutoPay": false,
        "LevelOfDetailLoaded": 0,
        "SelfBadDebtAmount": null,
        "SelfBadDebtAmountRaw": 0,
        "IsClosedHospitalAccount": false,
        "IsBadDebtVisit": false,
        "IsContestedHAR": false,
        "IsPaymentPlanEstimate": false,
        "IsResolvedEstimatedPPAccount": false,
        "NotOnPlanAmount": null,
        "NotOnPlanAmountRaw": 0,
        "EmptyVisitEstimateID": null,
        "EstimateInfo": null,
        "PatFriendlyAccountStatus": 0,
        "VisitBadDebtScenario": 0,
        "IsUnpayableHAR": false,
        "PatFriendlyAccountStatusAccessibleText": "",
        "VisitStatusesEqualToClosed": [
          0
        ],
        "IsOnPaymentPlan": false,
        "IsNotOnPaymentPlan": false,
        "AgencyInformation": {
          "Name": "",
          "PhoneNumber": "",
          "AgencyID": 0
        },
        "AgencyInformationDescription": null
      }
    ],
    "ContestedVisitList": [],
    "ContestedVisitListAmount": "",
    "HasVisits": false,
    "ShowingAll": false,
    "HasUnconvertedPBVisits": false,
    "CanMakePayment": false,
    "CanEditPaymentPlan": false,
    "URLMakePayment": null,
    "URLEditPaymentPlan": null,
    "Filters": {
      "FilterClass": "",
      "Options": [
        {
          "OptionClass": "",
          "OptionLabel": ""
        }
      ]
    },
    "PartialPaymentPlanAlert": {
      "Code": 0,
      "Banner": {
        "HeaderText": "",
        "DetailText": "",
        "AssistiveText": "",
        "ButtonLabel": "",
        "ButtonAssistiveText": "",
        "ButtonUrl": "",
        "ButtonID": null,
        "ButtonClass": null,
        "ButtonData": null,
        "TelephoneLink": null,
        "ButtonLabelSecondary": null,
        "ButtonUrlSecondary": null,
        "ButtonIDSecondary": null,
        "ButtonClassSecondary": null,
        "ButtonAriaDescribedByContentSecondary": null,
        "ButtonAriaDescribedByIdSecondary": null,
        "ButtonDataSecondary": null,
        "DisableDetailTextHtmlEncoding": false,
        "BannerType": "",
        "BannerTypeReact": "",
        "IconOverride": "",
        "IconAltTextOverride": null,
        "FontSize": 0,
        "UseH3Header": false
      }
    },
    "BillingSystem": 0,
    "billType": 0,
    "IsStatement": false,
    "StatementDisplayDate": null,
    "UndistributedPayments": [],
    "ShouldShowADACopyright": false,
    "SharedAgencyInformation": {
      "Name": "",
      "PhoneNumber": "",
      "AgencyID": 0
    }
  }
} as const;

// /billing/details/loadpaymentlist
export const loadPaymentList = {
  "Success": false,
  "Data": {
    "PaymentList": [
      {
        "ID": "",
        "ElementID": "",
        "Index": "",
        "DayOfMonth": 0,
        "Month": 0,
        "Year": 0,
        "FormattedDateDisplay": "",
        "Description": "",
        "SubText": null,
        "HtmlSubText": "",
        "PaymentAmountDisplay": "",
        "UndistributedAmountDisplay": null,
        "CoverageInfo": null,
        "Receipt": {
          "SerialNumber": "",
          "FileName": "",
          "BlobToken": "",
          "IsValidReceipt": false,
          "DisplayNumber": "",
          "PrintStatus": 0,
          "ReceiptStatus": null,
          "ViewReceiptOptions": {
            "AriaDescribedBy": null,
            "AriaLabel": "",
            "Callback": null,
            "CssClasses": "",
            "DataAttrs": {
              "serial-number": "",
              "blob-token": "",
              "file-path": "",
              "display-number": ""
            },
            "IconCssClasses": "",
            "IconPath": "",
            "Id": null,
            "IsDisabled": false,
            "IsSubmit": false,
            "LinkTarget": null,
            "MiscContent": null,
            "Path": null,
            "Title": null,
            "UsesJqShowHide": false,
            "IsSvgSprite": false,
            "CommandType": 0
          },
          "MobileDocViewerSupported": false,
          "Url": null
        },
        "IsBadDebtAdj": false,
        "IsWriteOffAdj": false,
        "IsSurchargeAdj": false,
        "CanEdit": false,
        "EditPaymentOptions": null,
        "CanCancel": false,
        "CancelCommandOptions": null,
        "ConsentDocument": null,
        "ViewConsentOptions": null,
        "IsCardExpiringSoon": false,
        "HasCardExpired": false
      }
    ],
    "Filters": null
  }
} as const;

// /clinical/careteam/load and /clinical/careteam/loadexternal
// HAND-WRITTEN, unlike the generated skeletons around it: transcribed from a
// live response rather than emitted by the capture harness, which does not
// reach the legacy (non-/api) activities.
// PascalCase because Care Team is a legacy MVC activity, not one of the React
// `/api/*` ones. Verified against two live instances, one on each release; both
// returned this identical 23-field provider shape, and `LoadExternal` returns
// the same envelope with its own ProvidersList. Three leaves are NOT strings:
// `CareTeamStatus` is a number, `AboutMeBlurb` is an array, and `Organizations`
// / `SchedulableVisitTypes` are null on both instances.
export const careTeamLoad = {
  "ProvidersList": [
    {
      "ID": "",
      "Name": "",
      "Photo": "",
      "NationalProviderID": "",
      "WebPageUrl": "",
      "InfoBlurbUrl": "",
      "AboutMeBlurb": [],
      "CanViewProviderDetails": false,
      "CanDirectSchedule": false,
      "CanRequestAppointment": false,
      "CanMessage": false,
      "CommCenterMessageUrl": "",
      "CanRequestCustomAppt": false,
      "HasNoProviderRecord": false,
      "IsNewSchedulingEnabled": false,
      "Specialty": "",
      "Relation": "",
      "SchedulableVisitTypes": null,
      "DepartmentID": "",
      "Organizations": null,
      "IsExternal": false,
      "CareTeamStatus": 0,
      "CanHideProvider": false
    }
  ],
  "DescriptiveTitle": "",
  "TabColorClass": "",
  "IsCustomApptReqEnabled": false,
  "CustomRequestAppointmentLink": ""
} as const;

// /api/providers/getproviderbioprivate
// HAND-WRITTEN, like careTeamLoad above: transcribed from a live response on
// one instance (7 providers, identical key sets). The React provider-details
// page's data call, keyed by a care team row's encrypted `ID`; `npi` is the
// provider's NPI in plain digits. Arrays that were empty on every provider
// (`race`, `languages`, `reviews`, `educationEntries`, …) are `[]` here
// because their element shape has never been seen.
export const getProviderBioPrivate = {
  "name": "",
  "photoUrl": "",
  "staticPhotoUrl": "",
  "bioPath": "",
  "bioSlug": "",
  "bioId": "",
  "nameLastFirst": "",
  "providerPatientRelation": 0,
  "gender": "",
  "race": [],
  "ethnicity": [],
  "credentials": "",
  "languages": [],
  "clinicalInterests": [],
  "specialtyIds": [""],
  "locations": [
    {
      "id": "",
      "recordType": 0,
      "name": "",
      "address": [""],
      "discreteAddress": {
        "streetAddress": [""],
        "city": "",
        "state": "",
        "stateName": "",
        "zip": "",
        "country": ""
      },
      "coordinates": { "latitude": 0, "longitude": 0 },
      "phoneNumber": "",
      "accessRestrictions": [],
      "telehealthStyles": [],
      "isInNetwork": false,
      "seesNewPatients": "",
      "bioSlug": "",
      "bioId": ""
    }
  ],
  "aboutMe": "",
  "videos": [],
  "webPageUrl": "",
  "npi": "",
  "patientGroupsSeen": [],
  "seesNewPatients": "",
  "specialties": [""],
  "standardFilterNames": [],
  "nrxFilterNames": [],
  "managedCareFilterName": "",
  "rating": { "ratingValue": 0, "ratingMaxValue": 0, "ratingCount": 0 },
  "reviews": [],
  "educationEntries": [],
  "publications": [],
  "allPublicationsUrl": "",
  "affiliations": [],
  "keywords": [],
  "boardCertifications": [],
  "licenses": [{ "state": "", "licenseNumber": "" }],
  "hospitalAffiliations": [],
  "isInternal": false,
  "completedCulturalTraining": "",
  "specialtySearchTerms": [],
  "id": ""
} as const;

// /community/shared/loadcommunitylinks
export const loadCommunityLinks = {
  "IsConsentNeeded": false,
  "HideAskLater": false,
  "HasSearchableOrgs": false,
  "OrgList": {
    "*": {
      "OrganizationName": "",
      "OrganizationId": "",
      "CELocationId": "",
      "RelatedOrganizations": null,
      "HasChildOrgs": false,
      "LinkType": 0,
      "LogoUrl": "",
      "TermsAndConditionsUrl": "",
      "ProxyTermsAndConditionsUrl": "",
      "UserActionStatus": 0,
      "IsDisabled": false,
      "ShowSignup": false,
      "ShowSignUpUnavailableMessage": false,
      "Accept": false,
      "UserMyChartStatus": 0,
      "CanScheduleCrossOrgVideoVisit": false,
      "IsSSO": false,
      "IncompleteH2GSetup": false,
      "LastEncounterDetail": {
        "Patient": "",
        "Physician": "",
        "Department": "",
        "Date": "",
        "Time": ""
      },
      "LastAccessTokenDateTime": null,
      "DisplayAutoRefresh": false,
      "DisplayAddress": [
        ""
      ],
      "ShowUnavailableMsg": false,
      "CurrentlyLoadingDxrData": false,
      "ErrorLoadingDxrData": false,
      "CanJump": false,
      "HiddenFromMyChart": 0,
      "CanCreateCELink": false,
      "InProgressOrgNotSeen": false,
      "LinkErrorCode": "",
      "HasValidRefreshToken": false,
      "IsWithinThrottlingTime": false,
      "ShouldRemindForUpdate": false,
      "ShowInRefreshBanner": false,
      "IsInvalidCeLink": false,
      "InvalidLinkReason": 0,
      "InvalidLinkRetryDate": "",
      "IsMyChartCentral": false,
      "IdentityRelationship": 0,
      "H2GRemoteAuthLinkWorkflow": 0,
      "ShouldDisableLink": false,
      "ErrorMessage": null,
      "DisclaimerOverride": false,
      "NeedCeAuth": false,
      "IsPPOC": false,
      "PayerOrgDetails": {
        "IsPayerOnly": false,
        "IsPayvider": false,
        "IsPayer": false,
        "IsPayerLicensedForMyChart": false,
        "PayerChildWebsiteName": "",
        "PayerCvgLogo": "",
        "PayerCvgToken": "",
        "PayerCvgName": "",
        "PayerCvgLogoMagicId": ""
      },
      "NewSubjectList": null
    }
  },
  "AutoQueryList": {},
  "Spotlight": [
    {
      "OrganizationName": "",
      "ChildOrganizationName": "",
      "OrganizationId": "",
      "ChildId": "",
      "LogoUrl": "",
      "DisplayAddress": [
        ""
      ],
      "ShowUnavailableMsg": false,
      "UnavailableMsg": 0,
      "ShowAssociations": false,
      "EpicStatus": false,
      "PayerOrgDetails": {
        "IsPayerOnly": false,
        "IsPayvider": false,
        "IsPayer": false,
        "IsPayerLicensedForMyChart": false,
        "PayerChildWebsiteName": "",
        "PayerCvgLogo": "",
        "PayerCvgToken": "",
        "PayerCvgName": "",
        "PayerCvgLogoMagicId": ""
      },
      "ShouldDisableLink": false,
      "DisclaimerOverride": false
    }
  ],
  "H2GHasBeenViewed": false,
  "CEOptOut": false,
  "IsNPP": false,
  "InProgressList": {},
  "FhirUpdateFrequency": 0,
  "FhirSessionThrottlingTime": 0,
  "IsSelfVerified": false,
  "ForwardedLinks": [],
  "HomeOrgName": ""
} as const;

// /personalinformation/getcontactinformation
export const getContactInformation = {
  "PermanentAddress": {
    "IsViewOnly": false,
    "RequiredFieldNames": [],
    "Success": false,
    "IsPending": false,
    "Street": "",
    "City": "",
    "County": {
      "Value": null,
      "Number": "",
      "Title": "",
      "Abbreviation": null,
      "Abbr": null,
      "Comment": null,
      "IsInactive": false,
      "TitleUtf8": null,
      "AbbreviationUtf8": null,
      "IsFallbackUsed": false
    },
    "State": {
      "Value": null,
      "Number": "",
      "Title": "",
      "Abbreviation": "",
      "Abbr": null,
      "Comment": null,
      "IsInactive": false,
      "TitleUtf8": null,
      "AbbreviationUtf8": null,
      "IsFallbackUsed": false
    },
    "Zip": "",
    "Country": {
      "Value": null,
      "Number": "",
      "Title": "",
      "Abbreviation": null,
      "Abbr": null,
      "Comment": null,
      "IsInactive": false,
      "TitleUtf8": null,
      "AbbreviationUtf8": null,
      "IsFallbackUsed": false
    },
    "HouseNumber": "",
    "District": {
      "Value": null,
      "Number": "",
      "Title": null,
      "Abbreviation": "",
      "Abbr": null,
      "Comment": null,
      "IsInactive": false,
      "TitleUtf8": null,
      "AbbreviationUtf8": null,
      "IsFallbackUsed": false
    },
    "Building": "",
    "Floor": "",
    "Unit": "",
    "FormattedValues": [
      ""
    ],
    "AllowArbitraryInput": false,
    "AllowDefaults": false,
    "GeocodeScore": null,
    "GeocodeLatitude": null,
    "GeocodeLongitude": null,
    "GeocodeGranularity": null
  },
  "TemporaryAddress": {
    "PhoneNumber": "",
    "StartDateDisplay": null,
    "EndDateDisplay": null,
    "StartDateISO": "",
    "EndDateISO": "",
    "RequiredFieldNames": [],
    "Success": false,
    "IsPending": false,
    "CollapsedStatus": null,
    "Street": "",
    "City": "",
    "County": {
      "Value": null,
      "Number": "",
      "Title": "",
      "Abbreviation": null,
      "Abbr": null,
      "Comment": null,
      "IsInactive": false,
      "TitleUtf8": null,
      "AbbreviationUtf8": null,
      "IsFallbackUsed": false
    },
    "State": {
      "Value": null,
      "Number": "",
      "Title": "",
      "Abbreviation": "",
      "Abbr": null,
      "Comment": null,
      "IsInactive": false,
      "TitleUtf8": null,
      "AbbreviationUtf8": null,
      "IsFallbackUsed": false
    },
    "Zip": "",
    "Country": {
      "Value": null,
      "Number": "",
      "Title": "",
      "Abbreviation": null,
      "Abbr": null,
      "Comment": null,
      "IsInactive": false,
      "TitleUtf8": null,
      "AbbreviationUtf8": null,
      "IsFallbackUsed": false
    },
    "HouseNumber": "",
    "District": {
      "Value": null,
      "Number": "",
      "Title": null,
      "Abbreviation": "",
      "Abbr": null,
      "Comment": null,
      "IsInactive": false,
      "TitleUtf8": null,
      "AbbreviationUtf8": null,
      "IsFallbackUsed": false
    },
    "Building": "",
    "Floor": "",
    "Unit": "",
    "FormattedValues": [],
    "AllowArbitraryInput": false,
    "AllowDefaults": false,
    "GeocodeScore": null,
    "GeocodeLatitude": null,
    "GeocodeLongitude": null,
    "GeocodeGranularity": null
  },
  "PermanentDefaults": [],
  "TemporaryDefaults": [],
  "AllowArbitraryInput": false,
  "AllowDefaults": false,
  "SecureCommunicationInfo": {
    "SecureEmail": "",
    "EmailAddress": "",
    "SecureMobile": "",
    "MobilePhone": "",
    "CanSupportEmail": false,
    "CanSupportMobile": false,
    "CanSupportOverwrite": false,
    "DoesEmailNeedAttention": false,
    "DoesMobileNeedAttention": false,
    "IsEmailDeleted": false,
    "IsMobileDeleted": false,
    "AreBothDeleted": false,
    "AreNeitherDeleted": false,
    "DoBothNeedAttention": false,
    "DoNeitherNeedAttention": false,
    "ContactVerificationDisabled": false
  },
  "HomePhone": "",
  "WorkPhone": "",
  "PreferredDevice": "",
  "RequiredFieldNames": [],
  "IsNonPatientProxyRecord": false,
  "IsTemporaryAddressDisabled": false,
  "ValidationErrors": [],
  "IsPending": false,
  "ReadOnlyFieldNames": [],
  "HasEditableField": false
} as const;

// /proxyswitch
export const proxySwitch = {
  "ProxySubjectList": [
    {
      "Id": "",
      "Ids": [],
      "DisplayName": "",
      "DisplayText": null,
      "PhotoUrl": "",
      "PhotoMagicId": null,
      "BlobToken": "",
      "TabColor": 0,
      "LinkUrl": "",
      "IsSelected": false,
      "IsSelf": false,
      "Loading": false,
      "Disabled": false,
      "ServiceAreaAbbreviationList": ""
    }
  ],
  "ShowFriendsAndFamily": false,
  "ShouldTryAgain": false,
  "ShowPersonalInformation": false,
  "ShowAccountSettings": false,
  "AvailableLanguageList": [
    {
      "Name": "",
      "DisplayText": "",
      "IsSelected": false
    }
  ],
  "CurrentlySelectedTabColor": 0
} as const;

// /visits/visitslist/loadpast
export const visitsLoadPast = {
  "ViewBagProperties": {
    "LoadingOrgNames": "",
    "ErrorOrgNames": "",
    "ManualOrgNames": ""
  },
  "SerializedIndex": "",
  "List": {
    "*": {
      "ViewbagProperties": {},
      "Organization": {
        "OrganizationId": "",
        "OrganizationIdentifier": null,
        "RelatedOrganizations": null,
        "HasChildOrgs": false,
        "CELocationId": null,
        "CELocationHSI": null,
        "WebsiteName": null,
        "OrganizationName": "",
        "MyChartAppName": null,
        "SsnLabel": null,
        "IsLocal": false,
        "LogoUrl": "",
        "TermsAndConditionsUrl": null,
        "ProxyTermsAndConditionsUrl": null,
        "Address": [
          ""
        ],
        "DisplayAddress": null,
        "DiscreteAddress": {
          "StreetAddress": [
            ""
          ],
          "City": "",
          "State": "",
          "StateName": "",
          "Zip": "",
          "Country": ""
        },
        "ContactInformation": null,
        "UrlList": null,
        "IsSSO": false,
        "IncompleteH2GSetup": false,
        "LastEncounterInfo": null,
        "IsGeneric": false,
        "PayerOrgDetails": {
          "OrganizationId": null,
          "IsPayerOnly": false,
          "IsPayvider": false,
          "IsPayer": false,
          "IsPayerLicensedForMyChart": false,
          "PayerChildWebsiteName": null,
          "PayerDXO": null,
          "PayerCvgLogo": null,
          "PayerCvgLogoMagicId": null,
          "PayerCvgToken": null,
          "PayerCvgName": null
        },
        "IsMyChartCentral": false,
        "IsSameOrganization": false
      },
      "List": [
        {
          "HasPaymentFeature": false,
          "HasQuestionnaireFeature": false,
          "HasNewPvdFeature": false,
          "IsNotViewed": false,
          "IsViewStatusVisible": false,
          "IsClinicalNoteAvailable": false,
          "IsNotesOnly": false,
          "IsVisitAmbulatory": false,
          "FeedbackQnrIDs": [],
          "IsAmbPastVisitDetailsEnabled": false,
          "IsAllIPSecurityPointsDisabled": false,
          "IsIPPastVisitDetailsEnabled": false,
          "IsPastVisitDetailsEnabled": false,
          "ShowVisitDetails": false,
          "PrimaryDate": "",
          "CsnForECheckIn": "",
          "UnverifiedProxyJumpUrl": null,
          "RescheduledDatString": null,
          "IsNoShow": false,
          "LeftWithoutSeen": false,
          "DischargeDate": null,
          "HasDownloadSummaryLink": false,
          "HasTransmitSummaryLink": false,
          "CanRedirectToApptDetails": false,
          "PastVisitBucket": "",
          "IsClinicalInformationAvailable": false,
          "OwnedBy": 0,
          "AdmissionDateRange": null,
          "IsApptDetailsEnabled": false,
          "IsRequestCancelEnabled": false,
          "IsDirectCancelEnabled": false,
          "IsRescheduleEnabled": false,
          "IsCopayEnabled": false,
          "IsVisitSummaryEnabled": false,
          "IsDownloadSummaryEnabled": false,
          "IsTransmitCEEnabled": false,
          "IsTransmitDirectEnabled": false,
          "IsDischargeInstrEnabled": false,
          "IsPatHandoutsEnabled": false,
          "IsIPReviewEnabled": false,
          "IsDischargeSummaryEnabled": false,
          "IsProviderLinkEnabled": false,
          "IsPreadmissionEnabled": false,
          "IsEcheckInCompleted": false,
          "Csn": "",
          "Id": "",
          "ReferenceID": "",
          "OrganizationLinks": [],
          "PrimaryOrganizationLink": null,
          "Organization": {
            "OrganizationId": "",
            "OrganizationIdentifier": null,
            "RelatedOrganizations": null,
            "HasChildOrgs": false,
            "CELocationId": null,
            "CELocationHSI": null,
            "WebsiteName": null,
            "OrganizationName": "",
            "MyChartAppName": null,
            "SsnLabel": null,
            "IsLocal": false,
            "LogoUrl": "",
            "TermsAndConditionsUrl": null,
            "ProxyTermsAndConditionsUrl": null,
            "Address": [
              ""
            ],
            "DisplayAddress": null,
            "DiscreteAddress": {
              "StreetAddress": [
                ""
              ],
              "City": "",
              "State": "",
              "StateName": "",
              "Zip": "",
              "Country": ""
            },
            "ContactInformation": null,
            "UrlList": null,
            "IsSSO": false,
            "IncompleteH2GSetup": false,
            "LastEncounterInfo": null,
            "IsGeneric": false,
            "PayerOrgDetails": {
              "OrganizationId": null,
              "IsPayerOnly": false,
              "IsPayvider": false,
              "IsPayer": false,
              "IsPayerLicensedForMyChart": false,
              "PayerChildWebsiteName": null,
              "PayerDXO": null,
              "PayerCvgLogo": null,
              "PayerCvgLogoMagicId": null,
              "PayerCvgToken": null,
              "PayerCvgName": null
            },
            "IsMyChartCentral": false,
            "IsSameOrganization": false
          },
          "EncodedOrgID": null,
          "Month": 0,
          "DateOfMonth": "",
          "Year": "",
          "IsLocal": false,
          "IsNonEpic": false,
          "IsSingleProvider": false,
          "Telemedicine": null,
          "EVisit": null,
          "CanShowTelemedicine": false,
          "Dat": "",
          "Date": "",
          "Time": "",
          "IsClientTime": false,
          "ClientTimeZoneMarker": "",
          "EncounterType": 0,
          "VisitTypeName": "",
          "Instant": "",
          "ArrivalTime": null,
          "CanShowArrivalTime": false,
          "EarlyArrivalReason": null,
          "DurationInMinutes": null,
          "HasDuration": false,
          "Copay": null,
          "CanShowPayments": false,
          "ShortDate": "",
          "IsTimeToBeDetermined": false,
          "IsHideVisitTime": false,
          "CanShowAppointmentTime": false,
          "TimeZone": "",
          "Providers": [
            {
              "EncryptedId": "",
              "Name": "",
              "Type": 0,
              "PhotoUrl": "",
              "PhotoLink": null,
              "WebPageUrl": "",
              "HasPhotoOnBlob": false,
              "PhotoBlobToken": "",
              "IsPerson": false,
              "Department": {
                "Id": "",
                "Name": "",
                "Address": [
                  ""
                ],
                "HasAddress": false,
                "PhoneNumber": "",
                "Instructions": [],
                "ShouldShowInstructions": false,
                "TimeZone": "",
                "ArrivalLocation": "",
                "Specialty": {
                  "Value": "",
                  "Title": "",
                  "TitleUtf8": null,
                  "Abbreviation": ""
                },
                "CanShowDrivingDirections": false,
                "IsPreadmissionLocation": false
              },
              "PhotoClass": ""
            }
          ],
          "OtherProviders": [],
          "NumberOfOthers": 0,
          "PrimaryProvider": {
            "EncryptedId": "",
            "Name": "",
            "Type": 0,
            "PhotoUrl": "",
            "PhotoLink": null,
            "WebPageUrl": "",
            "HasPhotoOnBlob": false,
            "PhotoBlobToken": "",
            "IsPerson": false,
            "Department": {
              "Id": "",
              "Name": "",
              "Address": [
                ""
              ],
              "HasAddress": false,
              "PhoneNumber": "",
              "Instructions": [],
              "ShouldShowInstructions": false,
              "TimeZone": "",
              "ArrivalLocation": "",
              "Specialty": {
                "Value": "",
                "Title": "",
                "TitleUtf8": null,
                "Abbreviation": ""
              },
              "CanShowDrivingDirections": false,
              "IsPreadmissionLocation": false
            },
            "PhotoClass": ""
          },
          "PrimaryProviderName": "",
          "PrimaryDepartment": {
            "Id": "",
            "Name": "",
            "Address": [
              ""
            ],
            "HasAddress": false,
            "PhoneNumber": "",
            "Instructions": [],
            "ShouldShowInstructions": false,
            "TimeZone": "",
            "ArrivalLocation": "",
            "Specialty": {
              "Value": "",
              "Title": "",
              "TitleUtf8": null,
              "Abbreviation": ""
            },
            "CanShowDrivingDirections": false,
            "IsPreadmissionLocation": false
          },
          "CanRequestCancel": false,
          "IsCanceled": false,
          "CanReschedule": false,
          "RescheduledDat": "",
          "IsDetailsEnabled": false,
          "IsInHomeVisit": false,
          "ECheckIn": null,
          "CanShowECheckIn": false,
          "ShouldDeprecateECheckInBrand": false,
          "IsMultiPhaseOn": false,
          "CanShowECheckInComplete": false,
          "IsECheckInComplete": false,
          "HasChildrenNeedingECheckIn": false,
          "NextIncompleteVisitECheckInCsn": null,
          "IsEcheckInEnabled": false,
          "IsECheckInIncomplete": false,
          "CanECheckIn": false,
          "ShouldShowECheckInInGuideBanner": false,
          "CanShowAddToCalendar": false,
          "IsPastVisit": false,
          "HighlightDate": "",
          "IsDrivingDirectionsEnabled": false,
          "ConfirmationStatus": 0,
          "IsConfirmed": false,
          "IsCancelRequestSent": false,
          "CanDirectlyCancel": false,
          "IsUsingFallbackVisitTypeName": false,
          "ChiefComplaint": "",
          "Diagnoses": null,
          "HasSentUpgradeRequest": false,
          "CanSendUpgradeRequest": false,
          "IsUserInitiatedArrivalAllowed": false,
          "SelfArrivalMechanism": 0,
          "SelfArrivalBannerViewModel": null,
          "GeolocationArrival": 0,
          "ArrivalStatus": null,
          "PatientNextStepInstructions": "",
          "ArrivalAdditionalActions": [],
          "IsArrived": false,
          "IsProxyRequestMinorFormOn": false,
          "ProxyRequestMinorForm": "",
          "GuestPatientFirstName": null,
          "TelehealthMode": 0,
          "IsUnverifiedOnDemandVideoVisit": false,
          "EncryptedLvvId": null,
          "InProgress": false,
          "IsResidentialMed": false,
          "ShowPFIOLink": false,
          "IsCEOptedIn": false,
          "UserMyChartStatus": 0,
          "EncounterIsSurgery": false,
          "EncounterIsEDVisit": false,
          "IsPreadmission": false,
          "SurgeryTimeOfDay": 0,
          "PreadmissionLocation": null,
          "Cases": null,
          "IsHovPreadmission": false,
          "HasProcedures": false,
          "NumberOfProcedures": 0,
          "SurgicalProcedures": null,
          "ComponentVisits": null,
          "HasComponentVisits": false,
          "HasPaymentInfo": false,
          "IsFullyPaid": false,
          "CompleteECheckInCount": 0,
          "TotalECheckInCount": 0,
          "EpisodeDetails": {
            "GestationalAge": ""
          }
        }
      ],
      "ListSize": 0,
      "HasMoreData": false,
      "CanSearch": false,
      "SkippedSomeResults": false,
      "SerializedIndex": ""
    }
  },
  "CanSearch": false,
  "CanAllSearch": false,
  "CanSort": false,
  "AutoRenderThisSet": false,
  "SkippedSomeResults": false,
  "Organizations": {
    "*": {
      "OrganizationId": "",
      "OrganizationIdentifier": null,
      "RelatedOrganizations": null,
      "HasChildOrgs": false,
      "CELocationId": null,
      "CELocationHSI": null,
      "WebsiteName": null,
      "OrganizationName": "",
      "MyChartAppName": null,
      "SsnLabel": null,
      "IsLocal": false,
      "LogoUrl": "",
      "TermsAndConditionsUrl": null,
      "ProxyTermsAndConditionsUrl": null,
      "Address": [
        ""
      ],
      "DisplayAddress": null,
      "DiscreteAddress": {
        "StreetAddress": [
          ""
        ],
        "City": "",
        "State": "",
        "StateName": "",
        "Zip": "",
        "Country": ""
      },
      "ContactInformation": null,
      "UrlList": null,
      "IsSSO": false,
      "IncompleteH2GSetup": false,
      "LastEncounterInfo": null,
      "IsGeneric": false,
      "PayerOrgDetails": {
        "OrganizationId": null,
        "IsPayerOnly": false,
        "IsPayvider": false,
        "IsPayer": false,
        "IsPayerLicensedForMyChart": false,
        "PayerChildWebsiteName": null,
        "PayerDXO": null,
        "PayerCvgLogo": null,
        "PayerCvgLogoMagicId": null,
        "PayerCvgToken": null,
        "PayerCvgName": null
      },
      "IsMyChartCentral": false,
      "IsSameOrganization": false
    }
  }
} as const;

// /visits/visitslist/loadupcoming
export const visitsLoadUpcoming = {
  "LaterVisitsList": [
    {
      "HasPaymentFeature": false,
      "HasQuestionnaireFeature": false,
      "HasNewPvdFeature": false,
      "PrimaryDate": "",
      "CsnForECheckIn": "",
      "UnverifiedProxyJumpUrl": null,
      "RescheduledDatString": null,
      "IsNoShow": false,
      "LeftWithoutSeen": false,
      "DischargeDate": null,
      "HasDownloadSummaryLink": false,
      "HasTransmitSummaryLink": false,
      "CanRedirectToApptDetails": false,
      "PastVisitBucket": null,
      "IsClinicalInformationAvailable": false,
      "OwnedBy": 0,
      "AdmissionDateRange": null,
      "IsApptDetailsEnabled": false,
      "IsRequestCancelEnabled": false,
      "IsDirectCancelEnabled": false,
      "IsRescheduleEnabled": false,
      "IsCopayEnabled": false,
      "IsVisitSummaryEnabled": false,
      "IsDownloadSummaryEnabled": false,
      "IsTransmitCEEnabled": false,
      "IsTransmitDirectEnabled": false,
      "IsDischargeInstrEnabled": false,
      "IsPatHandoutsEnabled": false,
      "IsIPReviewEnabled": false,
      "IsDischargeSummaryEnabled": false,
      "IsProviderLinkEnabled": false,
      "IsPreadmissionEnabled": false,
      "IsEcheckInCompleted": false,
      "Csn": "",
      "Id": "",
      "ReferenceID": "",
      "OrganizationLinks": [],
      "PrimaryOrganizationLink": null,
      "Organization": {
        "OrganizationId": "",
        "OrganizationIdentifier": null,
        "RelatedOrganizations": null,
        "HasChildOrgs": false,
        "CELocationId": null,
        "WebsiteName": null,
        "OrganizationName": "",
        "MyChartAppName": null,
        "SsnLabel": null,
        "IsLocal": false,
        "LogoUrl": "",
        "TermsAndConditionsUrl": null,
        "ProxyTermsAndConditionsUrl": null,
        "Address": [
          ""
        ],
        "DisplayAddress": null,
        "ContactInformation": null,
        "UrlList": null,
        "IsSSO": false,
        "IncompleteH2GSetup": false,
        "LastEncounterInfo": null,
        "IsGeneric": false,
        "PayerOrgDetails": {
          "OrganizationId": null,
          "IsPayerOnly": false,
          "IsPayvider": false,
          "IsPayer": false,
          "IsPayerLicensedForMyChart": false,
          "PayerChildWebsiteName": null,
          "PayerDXO": null,
          "PayerCvgLogo": null,
          "PayerCvgLogoMagicId": null,
          "PayerCvgToken": null,
          "PayerCvgName": null
        },
        "IsMyChartCentral": false,
        "IsSameOrganization": false
      },
      "EncodedOrgID": null,
      "Month": 0,
      "DateOfMonth": "",
      "Year": "",
      "IsLocal": false,
      "IsNonEpic": false,
      "IsSingleProvider": false,
      "Telemedicine": null,
      "EVisit": null,
      "CanShowTelemedicine": false,
      "Dat": "",
      "Date": "",
      "Time": "",
      "IsAM": false,
      "IsClientTime": false,
      "ClientTimeZoneMarker": "",
      "EncounterType": 0,
      "VisitTypeName": "",
      "Instant": "",
      "ArrivalTime": null,
      "CanShowArrivalTime": false,
      "EarlyArrivalReason": null,
      "DurationInMinutes": null,
      "HasDuration": false,
      "Copay": null,
      "CanShowPayments": false,
      "ShortDate": "",
      "IsTimeToBeDetermined": false,
      "IsHideVisitTime": false,
      "CanShowAppointmentTime": false,
      "TimeZone": "",
      "Providers": [
        {
          "EncryptedId": "",
          "Name": "",
          "Type": 0,
          "PhotoUrl": "",
          "PhotoLink": "",
          "WebPageUrl": "",
          "HasPhotoOnBlob": false,
          "PhotoBlobToken": "",
          "IsPerson": false,
          "Department": {
            "Id": "",
            "Name": "",
            "Address": [
              ""
            ],
            "HasAddress": false,
            "PhoneNumber": "",
            "Instructions": [],
            "ShouldShowInstructions": false,
            "TimeZone": "",
            "ArrivalLocation": "",
            "Specialty": {
              "Value": "",
              "Title": "",
              "TitleUtf8": null,
              "Abbreviation": ""
            },
            "CanShowDrivingDirections": false,
            "IsPreadmissionLocation": false
          },
          "PhotoClass": ""
        }
      ],
      "OtherProviders": [],
      "NumberOfOthers": 0,
      "PrimaryProvider": {
        "EncryptedId": "",
        "Name": "",
        "Type": 0,
        "PhotoUrl": "",
        "PhotoLink": "",
        "WebPageUrl": "",
        "HasPhotoOnBlob": false,
        "PhotoBlobToken": "",
        "IsPerson": false,
        "Department": {
          "Id": "",
          "Name": "",
          "Address": [
            ""
          ],
          "HasAddress": false,
          "PhoneNumber": "",
          "Instructions": [],
          "ShouldShowInstructions": false,
          "TimeZone": "",
          "ArrivalLocation": "",
          "Specialty": {
            "Value": "",
            "Title": "",
            "TitleUtf8": null,
            "Abbreviation": ""
          },
          "CanShowDrivingDirections": false,
          "IsPreadmissionLocation": false
        },
        "PhotoClass": ""
      },
      "PrimaryProviderName": "",
      "PrimaryDepartment": {
        "Id": "",
        "Name": "",
        "Address": [
          ""
        ],
        "HasAddress": false,
        "PhoneNumber": "",
        "Instructions": [],
        "ShouldShowInstructions": false,
        "TimeZone": "",
        "ArrivalLocation": "",
        "Specialty": {
          "Value": "",
          "Title": "",
          "TitleUtf8": null,
          "Abbreviation": ""
        },
        "CanShowDrivingDirections": false,
        "IsPreadmissionLocation": false
      },
      "CanRequestCancel": false,
      "IsCanceled": false,
      "CanReschedule": false,
      "RescheduledDat": "",
      "IsDetailsEnabled": false,
      "IsInHomeVisit": false,
      "ECheckIn": {
        "Status": {
          "Value": "",
          "Title": "",
          "Abbreviation": ""
        },
        "IsNotStarted": false,
        "IsInProgress": false,
        "IsComplete": false,
        "Barcode": "",
        "HasBarcodeStep": false,
        "ClinicSteps": [],
        "RequiredECheckInSteps": [],
        "OptionalECheckInSteps": null,
        "UnavailableECheckInSteps": null,
        "HasQuestionnaireLink": false,
        "IsAdmission": false,
        "IsSurgery": false,
        "IsQnrAfterBarcode": false,
        "IsConfirmationView": false,
        "SignUpLink": null,
        "HasSignUpLink": false,
        "IsRequiredForTelemedicine": false,
        "CanShow": false,
        "HasPaymentECheckInStep": false,
        "HasQuestionnaireStep": false,
        "IsInHelloPatientWindow": false,
        "MultiPhaseOn": false
      },
      "CanShowECheckIn": false,
      "ShouldDeprecateECheckInBrand": false,
      "CanShowECheckInComplete": false,
      "IsECheckInComplete": false,
      "NextIncompleteVisitECheckInCsn": null,
      "IsEcheckInEnabled": false,
      "IsECheckInIncomplete": false,
      "CanECheckIn": false,
      "ShouldShowECheckInInGuideBanner": false,
      "CanShowAddToCalendar": false,
      "IsPastVisit": false,
      "HighlightDate": "",
      "IsDrivingDirectionsEnabled": false,
      "ConfirmationStatus": 0,
      "IsConfirmed": false,
      "IsCancelRequestSent": false,
      "CanDirectlyCancel": false,
      "IsUsingFallbackVisitTypeName": false,
      "ChiefComplaint": "",
      "Diagnoses": null,
      "HasSentUpgradeRequest": false,
      "CanSendUpgradeRequest": false,
      "IsUserInitiatedArrivalAllowed": false,
      "SelfArrivalMechanism": 0,
      "SelfArrivalBannerViewModel": null,
      "GeolocationArrival": 0,
      "ArrivalStatus": 0,
      "PatientNextStepInstructions": "",
      "ArrivalAdditionalActions": [],
      "IsProxyRequestMinorFormOn": false,
      "ProxyRequestMinorForm": "",
      "GuestPatientFirstName": null,
      "TelehealthMode": 0,
      "IsUnverifiedOnDemandVideoVisit": false,
      "EncryptedLvvId": null,
      "InProgress": false,
      "IsResidentialMed": false,
      "ShowPFIOLink": false,
      "IsCEOptedIn": false,
      "UserMyChartStatus": 0,
      "EncounterIsSurgery": false,
      "EncounterIsEDVisit": false,
      "IsPreadmission": false,
      "SurgeryTimeOfDay": null,
      "PreadmissionLocation": null,
      "Cases": null,
      "IsHovPreadmission": false,
      "HasProcedures": false,
      "NumberOfProcedures": 0,
      "SurgicalProcedures": null,
      "ComponentVisits": null,
      "HasComponentVisits": false,
      "HasPaymentInfo": false,
      "IsFullyPaid": false,
      "CompleteECheckInCount": 0,
      "TotalECheckInCount": 0
    }
  ],
  "NextNDaysVisits": [],
  "InProgressVisits": [],
  "HighlightDays": [
    ""
  ],
  "HasPVG": false
} as const;

// https://www.mychart.org/cached-api/help/organizations/ (the org directory on
// mychart.org, not an instance endpoint). countryData/stateData are name and
// ZIP dictionaries the scraper never reads, so only their outer keys are held.
// `organizations` is deliberately NOT a key here: the endpoint omits it
// entirely unless the request asks for it with includeOrganizations=1.
export const helpOrganizations = {
  "organizationOptionsByScreenId": {},
  "countryData": {
    "alpha_2_index": {}
  },
  "stateData": {
    "abbreviation_index": {}
  }
} as const;

// One entry of that endpoint's `organizations` array. `logo` is absent on the
// eight organizations that have no image of their own, so it is not part of
// the skeleton either — conformToShape would otherwise invent an empty one and
// hide the two logo fallbacks every client implements.
export const helpOrganization = {
  "slgId": "",
  "name": "",
  "states": [],
  "countries": [],
  "brandName": "",
  "loginUrl": "",
  "liveOnCentral": false,
  "email": "",
  "phone": "",
  "faq": "",
  "aliases": []
} as const;

// /Scheduling/Anonymous/GetSchedulingWorkflowData
export const anonymousSchedulingWorkflowData = {
  "WorkflowSettings": {
    "WorkflowType": 0,
    "FromMinutesOffset": null,
    "FromDaysOffset": 0,
    "ToDaysOffset": 0,
    "NewProvFromDaysOffset": 0,
    "NewProvToDaysOffset": 0,
    "TicketId": null,
    "Csn": null,
    "RootDecisionTreeId": "",
    "DecisionTreeNodeId": "",
    "DecisionTreeAnswerId": null,
    "DecisionTreeNodeCsn": "",
    "AllowedProviderIds": null,
    "PreselectedProviderIds": null,
    "AllowedDepartmentIds": null,
    "PreselectedDepartmentIds": null,
    "PreselectedPatientType": 0,
    "AllowedReasonForVisitIds": null,
    "AllowedVisitTypeIds": null,
    "PreselectedReasonForVisitIds": null,
    "AllowedSpecialtyIds": [],
    "PreselectedSpecialtyId": null,
    "PreselectedSlotUID": null,
    "PromotedSpecialtyIds": [
      ""
    ],
    "StartDate": null,
    "EndDate": null,
    "CampaignId": "",
    "LinkSource": null,
    "ReferringPage": null,
    "TermIds": null,
    "InsuranceId": null,
    "ProviderStepSettings": {
      "ReadOnly": false,
      "Hide": false,
      "HideIfOne": false,
      "Collapse": false,
      "CollapseIfOne": false
    },
    "DepartmentStepSettings": {
      "ReadOnly": false,
      "Hide": false,
      "HideIfOne": false,
      "Collapse": false,
      "CollapseIfOne": false
    },
    "ReasonForVisitStepSettings": {
      "ReadOnly": false,
      "Hide": false,
      "HideIfOne": false,
      "Collapse": false,
      "CollapseIfOne": false
    },
    "QuickScheduleStepSettings": null,
    "SpecialtyStepSettings": {
      "ReadOnly": false,
      "Hide": false,
      "HideIfOne": false,
      "Collapse": false,
      "CollapseIfOne": false
    },
    "DateRangeSettings": null,
    "TimePreferences": null,
    "UseOnFileTimePreferences": false,
    "SchedulePreferences": {
      "Days": [],
      "Times": [],
      "TimeStrings": []
    },
    "DaysOfWeekList": [
      ""
    ],
    "PreselectedFilters": [],
    "AvailableFilters": [],
    "AllowTeamScheduling": 0,
    "ShowTeamBeforeSearch": 0,
    "SchedulingVerificationSteps": null,
    "AllowODVVComments": false,
    "RequireODVVComments": false,
    "RequireRequestComments": false,
    "ShowOtherProviderOption": false,
    "ShowOtherRfvOption": false,
    "MaxCommentsLength": 0,
    "RequireECheckInForTelemedicine": false,
    "MultiPhaseECheckInOn": false,
    "AllowOpenSchedulingWizard": false,
    "CanShowProviderFinderDefaultLink": false,
    "CanShowLocationFinderDefaultLink": false,
    "AllowOnMyWay": false,
    "DisableFavoriteAppointments": false,
    "RequestReasons": [],
    "RequireRescheduleReason": false,
    "RescheduleReasons": [
      {
        "Value": "",
        "Number": "",
        "Title": "",
        "Abbreviation": "",
        "Abbr": null,
        "Comment": null,
        "IsInactive": false,
        "TitleUtf8": "",
        "AbbreviationUtf8": "",
        "IsFallbackUsed": false
      }
    ],
    "LocationGroupMethod": 0,
    "LocationGroupingBehavior": 0,
    "ProviderNameDisplayFormat": 0,
    "Viewers": [],
    "AllowSelectViewers": false,
    "ShowViewers": false,
    "ShowInsuranceVerificationStep": false,
    "ShowDemographicVerificationStep": false,
    "HasOnDemandVideoVisitSecurity": false,
    "ShowVideoVisitSidebar": false,
    "HasQuickScheduleSecurity": false,
    "ShowEVisitSidebar": false,
    "HasAppointmentDetailsSecurity": false,
    "HasProviderDetailsSecurity": false,
    "IsAlwaysSelfPay": false,
    "ShowSidebarLinks": false,
    "GeolocationNumLocationsToSelect": 0,
    "GeolocationInnerRadius": 0,
    "GeolocationOuterRadius": 0,
    "MaxOpenSchedulingApptCount": 0,
    "CurrentDTE": 0,
    "IsReservationAllowed": false,
    "GeolocationDistanceUnits": 0,
    "GeolocationStreetAddress": [],
    "Banners": [],
    "AllowSelfSignup": false,
    "IsLoginEnabled": false,
    "TopicIds": [],
    "TopicNames": [],
    "IsWorkflowTurnedOn": false,
    "IsSortingByAvailability": false,
    "ServiceAreas": null,
    "StringKey": null,
    "DisableScheduleAsGuest": false,
    "DefaultProviderLanguages": [],
    "IsStandaloneWidget": false,
    "IsFromPrelogin": false,
    "IsFromShopperState": false,
    "HasSeparateLocationSelectionInTicketBundles": false,
    "IsPatientLocationStepRequired": false,
    "AccessCode": null,
    "IsProxy": false,
    "ProxyContextName": null,
    "IsAdminLoginFromHyperspace": false,
    "SkipMobileLogout": false,
    "AllowMobileSchedulingInlineRedirects": false,
    "HasPatientLocationRule": false,
    "EmbeddedConsecutiveSlotLoadLimit": 0,
    "CanUseCadenceAppointmentRequests": false,
    "IsInSchedulingDebugMode": false,
    "DebugModeBanner": null,
    "SourceWorkflow": 0,
    "HideBackNavigation": false,
    "IsDemoMode": false,
    "FinderType": null
  },
  "Providers": [],
  "Departments": [],
  "Locations": [],
  "TelehealthLocations": null,
  "HomeOrganizationName": "",
  "ProviderDepartmentPairs": [],
  "ReasonsForVisit": [],
  "ReasonForVisitDepartmentOverrides": [],
  "VisitTypes": [],
  "ActionPreviews": [],
  "VisitTypeDepartmentOverrides": [],
  "Specialties": [
    {
      "Id": "",
      "Name": "",
      "HelpText": null,
      "PhotoUrl": null,
      "StandardSpecialtyValue": null
    }
  ],
  "Tickets": [],
  "OrderMap": {},
  "OriginalAppointmentInfo": {
    "BundleId": null,
    "FromDte": null,
    "ToDte": null,
    "Dat": null,
    "SingleReasonForVisitId": null,
    "BundleReasonForVisitId": null,
    "OriginalAppointments": null,
    "IsForceSameDay": false
  },
  "OnDemandTelehealthData": {
    "TelehealthLocations": [
      {
        "Number": "",
        "Value": "",
        "Title": "",
        "Abbreviation": "",
        "SelectedByDefault": false,
        "SubLocations": [],
        "ID": null,
        "Name": null,
        "NameUTF8": null
      }
    ],
    "VideoVisitWaitTime": null,
    "OnDemandVideoVisitCSN": null,
    "XOrgId": null,
    "XOrgCSN": null,
    "ExistingVideoVisitCSN": null,
    "ExistingVideoVisitProviders": null,
    "ShowEmailOption": false,
    "ShowSMSOption": false,
    "CheckEmailOption": false,
    "CheckSMSOption": false,
    "EmailAddress": null,
    "PhoneNumber": null,
    "AreNewODVVsEnabled": false,
    "IsPushNotificationEnabled": false,
    "IsXOrgEnabled": false,
    "InXOrgQueue": false,
    "OnDemandVideoVisitError": false,
    "HideInsuranceStepForXOrg": false,
    "HideSchedulingOptions": false,
    "ExpandSplashPageByDefault": false,
    "HideEstimatedWait": false,
    "HideEstimatedCost": false,
    "ShowEstimatedCostForXORG": false,
    "RequireLocationConfirmation": false,
    "HomeLogoURL": null
  },
  "FavoriteAppointments": [],
  "SchedulingMenusViewModels": [],
  "LoadError": null,
  "IsWidget": false,
  "PreselectedTicketStatus": 0,
  "OtherRfvUrl": null,
  "OtherRfvFilename": ""
} as const;

// /Scheduling/Anonymous/GetSpecialtyData
export const anonymousSpecialtyData = {
  "WorkflowSettings": null,
  "Providers": [
    {
      "Name": "",
      "NameLastFirst": "",
      "BioSlug": "",
      "BioId": "",
      "PcpType": null,
      "SpecialtyIds": [
        ""
      ],
      "Specialties": [
        {
          "Value": "",
          "Number": "",
          "Title": "",
          "Abbreviation": "",
          "Abbr": null,
          "Comment": null,
          "IsInactive": false,
          "TitleUtf8": "",
          "AbbreviationUtf8": "",
          "IsFallbackUsed": false
        }
      ],
      "PhotoUrl": "",
      "WebPageUrl": "",
      "AllowedTelemedicineLocations": "",
      "PhotoClass": "",
      "IsStandardProvider": false,
      "IsPCP": false,
      "TeamProviders": [
        {
          "ProviderId": "",
          "DepartmentId": "",
          "ChildProviderIds": [],
          "IsTeamMember": false,
          "CanRequest": false,
          "CanScheduleTelemedicine": false,
          "CanLoginToSchedule": false,
          "VisitTypeInformation": [],
          "IsInNetwork": false,
          "PoolLine": null,
          "PoolTier": null
        }
      ],
      "Languages": [],
      "Gender": "",
      "Credentials": "",
      "ClinicalInterests": [],
      "Affiliations": null,
      "ID": "",
      "NameUTF8": null
    }
  ],
  "Departments": [
    {
      "Name": "",
      "Address": [
        ""
      ],
      "Coordinates": {
        "Latitude": 0,
        "Longitude": 0
      },
      "PhoneNumber": "",
      "OverridePhoneNumber": "",
      "IsUsingOverridePhoneNumber": false,
      "TimeZone": {
        "CacheTimeZone": {
          "Value": null,
          "Number": "",
          "Title": "",
          "Abbreviation": null,
          "Abbr": "",
          "Comment": "",
          "IsInactive": false,
          "TitleUtf8": null,
          "AbbreviationUtf8": null,
          "IsFallbackUsed": false
        },
        "DisplayName": ""
      },
      "FromMinutesOffset": null,
      "FromDaysOffset": 0,
      "ToDaysOffset": 0,
      "LookbackDays": 0,
      "AllowTeamScheduling": null,
      "AllowAppointmentRequest": false,
      "DistanceFromHome": null,
      "SpecialtyGroupId": "",
      "IsEnabledForNewProviderWorkflow": false,
      "HoursOfOperation": [],
      "PhotoUrl": "",
      "CanLoginToSchedule": false,
      "ID": "",
      "NameUTF8": null
    }
  ],
  "Locations": [
    {
      "Name": "",
      "Address": [],
      "Coordinates": {
        "Latitude": null,
        "Longitude": null
      },
      "DistanceFromHome": null,
      "DepartmentIds": [
        ""
      ],
      "ID": "",
      "NameUTF8": null
    }
  ],
  "TelehealthLocations": null,
  "HomeOrganizationName": "",
  "ProviderDepartmentPairs": [
    {
      "ProviderId": "",
      "DepartmentId": "",
      "ChildProviderIds": [],
      "IsTeamMember": false,
      "CanRequest": false,
      "CanScheduleTelemedicine": false,
      "CanLoginToSchedule": false,
      "VisitTypeInformation": [
        {
          "SeesChildren": "",
          "SeesAdolescents": "",
          "VisitTypeID": ""
        }
      ],
      "IsInNetwork": false,
      "PoolLine": null,
      "PoolTier": null
    }
  ],
  "ReasonsForVisit": [
    {
      "Id": "",
      "CategoryValue": "",
      "Title": "",
      "DisplayName": "",
      "CanDirectSchedule": false,
      "CanRequest": false,
      "CanRequestWithoutOverrides": false,
      "DefaultVisitTypeId": "",
      "AllowProviderSelect": false,
      "ReasonForVisitFirst": false,
      "ProviderFirst": false,
      "ProviderDisplayString": null,
      "LocationDisplayString": null,
      "NumberOfAvailableProviders": 0,
      "NumberOfAvailableLocations": 0,
      "ProviderIds": null,
      "DepartmentIds": null,
      "DirectProviderDepartmentPairIDs": [
        ""
      ],
      "RequestProviderDepartmentPairIDs": [],
      "QuickScheduleProviderDepartmentPairIDs": [],
      "RawApptComponents": null,
      "ApptComponentItems": {
        "FromDte": 0,
        "ExpirationDte": 0
      },
      "PhotoUrl": null,
      "PhotoFileName": "",
      "SortOrder": 0,
      "AppointmentRequestIds": [],
      "AccessCode": null,
      "AccessCodeFirstName": null,
      "IsDemographicAuthRequired": false,
      "SpecialtyGroupId": "",
      "EnabledForOnDemandVideoVisits": false,
      "TelemedicineVendorId": null,
      "TelemedicineVisitTypeId": null,
      "ScheduledTelemedicineVendorId": null,
      "OnDemandTelemedicineVendorId": null,
      "TelemedicineHardwareTestFdiId": null,
      "UseDeepLinkForHardwareTest": false,
      "TelemedicineMobileHardwareTestFdiId": null,
      "EnabledForQuickSchedule": false,
      "AllowedTelemedicineLocations": null,
      "AvailablePlatformsForLocalQuickSchedule": null,
      "AvailablePlatformsForLocalOnDemand": null,
      "InternallyAvailableForTelehealth": false,
      "ExternallyAvailableForTelehealth": false,
      "OnDemandRFV": null,
      "OnDemandOrganization": null,
      "OnDemandSlot": null,
      "LineInWDF40040": null,
      "LineInWDF15000": null,
      "InitiallyHidden": false,
      "Description": "",
      "IconCategoryId": 0,
      "CustomImage": "",
      "HasIncompleteSchedulingData": false,
      "ExpectedPatientType": 0,
      "HasPool": false,
      "Pool": null,
      "IconImageUrl": null,
      "IsPlaceholder": false
    }
  ],
  "ReasonForVisitDepartmentOverrides": [
    {
      "ReasonForVisitId": "",
      "DepartmentId": "",
      "VisitTypeId": "",
      "CanDirectSchedule": false,
      "CanRequest": false
    }
  ],
  "VisitTypes": [
    {
      "Name": null,
      "DisplayName": "",
      "AllowProviderSelect": false,
      "AllowChangeProvAndLocInResched": false,
      "DefaultTelehealthMode": 0,
      "AllowedTelehealthModes": [
        0
      ],
      "TelehealthModeDisplayNames": {
        "1": "",
        "2": ""
      },
      "SchedulingInstructions": [],
      "QuestionnaireId": "",
      "DecisionTreeId": "",
      "AnonymousSchedulingDecisionTreeId": "",
      "CustomStepBodyKey": null,
      "CustomStepHeader": null,
      "CustomStepContinueButtonText": null,
      "FromMinutesOffset": null,
      "FromDaysOffset": null,
      "ToDaysOffset": null,
      "AllowTeamScheduling": null,
      "IsAdvanced": false,
      "IsConditionalPanel": null,
      "CanLoadMoreTiers": false,
      "TierSearchRange": null,
      "Tier": null,
      "PoolLine": null,
      "IsPlaceholder": false,
      "ShowPanelAsMultipleVisits": false,
      "MenuLinkUri": "",
      "MenuLinkCompleteUri": null,
      "DataAttributes": null,
      "HasSeparateLocationSelectionInPanels": false,
      "ShowLocationStepForTelehealthVisit": false,
      "AllowProviderStepInDirectSched": false,
      "ActionPreviews": [],
      "ID": "",
      "NameUTF8": null
    }
  ],
  "ActionPreviews": [],
  "VisitTypeDepartmentOverrides": [
    {
      "VisitTypeId": "",
      "DepartmentId": "",
      "FromMinutesOffset": null,
      "FromDaysOffset": 0,
      "ToDaysOffset": 0,
      "AllowTeamScheduling": 0
    }
  ],
  "Specialties": [],
  "Tickets": [],
  "OrderMap": {},
  "OriginalAppointmentInfo": {
    "BundleId": null,
    "FromDte": null,
    "ToDte": null,
    "Dat": null,
    "SingleReasonForVisitId": null,
    "BundleReasonForVisitId": null,
    "OriginalAppointments": null,
    "IsForceSameDay": false
  },
  "OnDemandTelehealthData": null,
  "FavoriteAppointments": [],
  "SchedulingMenusViewModels": [],
  "LoadError": null,
  "IsWidget": false,
  "PreselectedTicketStatus": 0,
  "OtherRfvUrl": null,
  "OtherRfvFilename": ""
} as const;

// /GuestEstimates/SelectServiceArea (inlined $$WP.Estimates.OtherSAs element)
export const guestEstimatesServiceArea = {
  "Id": "",
  "Title": "",
  "Phone": "",
  "PhoneText": "",
  "Description": "",
  "LogoURL": "",
  "DefaultLogoURL": null,
  "SelectLocations": false,
  "BillingSystem": 0
} as const;

// /GuestEstimates/SelectLocation (inlined var model)
export const guestEstimatesLocationModel = {
  "Locations": [
    {
      "Id": "",
      "Title": "",
      "Phone": "",
      "PhoneText": "",
      "Description": "",
      "LogoURL": "",
      "DefaultLogoURL": null,
      "SelectLocations": false,
      "BillingSystem": 0
    }
  ],
  "IsMultiServiceArea": false,
  "ServiceArea": "",
  "IsGuest": false,
  "HasCompletedCaptcha": false,
  "Template": ""
} as const;

// /insurance/coverages/getcoverages — the patient's own coverages. The
// legacy Insurance activity's coverage list: `GET /Insurance` is a shell whose
// whole body is an empty `<div id="coverages-list">`, and this is what fills
// it. Captured on four live instances (three November 2025, one August 2025);
// the coverage element's field set was identical on all four, and one of the
// four has no coverage on file, which is what makes five empty arrays an
// observed answer rather than a guess.
//
// Only ActiveCoverages was non-empty on any captured account. The other four
// buckets carry the same element shape here because the controller builds all
// five with the one `convertRawCoverages` call (`bundles/insurance-controllers`),
// so they are the same type by construction rather than by observation.
export const insuranceGetCoverages = {
  "ActiveCoverages": [
    {
      "CoverageId": "",
      "CoverageName": "",
      "Index": "",
      "Status": 0,
      "CoverageType": 0,
      "PayorId": "",
      "PayorName": "",
      "PlanName": "",
      "SubscriberId": "",
      "SubscriberName": "",
      "SubscriberFirstName": "",
      "SubscriberLastName": "",
      "SubscriberDateOfBirth": null,
      "SubscriberIsSelf": false,
      "MemberId": "",
      "MemberName": "",
      "MemberFirstName": null,
      "MemberLastName": null,
      "MemberDateOfBirth": null,
      "GroupNumber": "",
      "Comments": "",
      "PatientIsSubscriber": null,
      "FrontDocument": null,
      "BackDocument": null,
      "IsCoverageDocumentFromPayer": null,
      "CvgCoveredStatus": 0,
      "CvgReason": 0,
      "FormattedEffectiveDate": "",
      "FormattedEndDate": "",
      "Future": false,
      "Termed": false,
      "PbiId": "",
      "SuspendedText": "",
      "CoverageFHIRId": "",
      "OrganizationId": ""
    }
  ],
  "CoveragesPendingSubmission": [
    {
      "CoverageId": "",
      "CoverageName": "",
      "Index": "",
      "Status": 0,
      "CoverageType": 0,
      "PayorId": "",
      "PayorName": "",
      "PlanName": "",
      "SubscriberId": "",
      "SubscriberName": "",
      "SubscriberFirstName": "",
      "SubscriberLastName": "",
      "SubscriberDateOfBirth": null,
      "SubscriberIsSelf": false,
      "MemberId": "",
      "MemberName": "",
      "MemberFirstName": null,
      "MemberLastName": null,
      "MemberDateOfBirth": null,
      "GroupNumber": "",
      "Comments": "",
      "PatientIsSubscriber": null,
      "FrontDocument": null,
      "BackDocument": null,
      "IsCoverageDocumentFromPayer": null,
      "CvgCoveredStatus": 0,
      "CvgReason": 0,
      "FormattedEffectiveDate": "",
      "FormattedEndDate": "",
      "Future": false,
      "Termed": false,
      "PbiId": "",
      "SuspendedText": "",
      "CoverageFHIRId": "",
      "OrganizationId": ""
    }
  ],
  "CoveragesPendingDeletion": [
    {
      "CoverageId": "",
      "CoverageName": "",
      "Index": "",
      "Status": 0,
      "CoverageType": 0,
      "PayorId": "",
      "PayorName": "",
      "PlanName": "",
      "SubscriberId": "",
      "SubscriberName": "",
      "SubscriberFirstName": "",
      "SubscriberLastName": "",
      "SubscriberDateOfBirth": null,
      "SubscriberIsSelf": false,
      "MemberId": "",
      "MemberName": "",
      "MemberFirstName": null,
      "MemberLastName": null,
      "MemberDateOfBirth": null,
      "GroupNumber": "",
      "Comments": "",
      "PatientIsSubscriber": null,
      "FrontDocument": null,
      "BackDocument": null,
      "IsCoverageDocumentFromPayer": null,
      "CvgCoveredStatus": 0,
      "CvgReason": 0,
      "FormattedEffectiveDate": "",
      "FormattedEndDate": "",
      "Future": false,
      "Termed": false,
      "PbiId": "",
      "SuspendedText": "",
      "CoverageFHIRId": "",
      "OrganizationId": ""
    }
  ],
  "CoveragesInReview": [
    {
      "CoverageId": "",
      "CoverageName": "",
      "Index": "",
      "Status": 0,
      "CoverageType": 0,
      "PayorId": "",
      "PayorName": "",
      "PlanName": "",
      "SubscriberId": "",
      "SubscriberName": "",
      "SubscriberFirstName": "",
      "SubscriberLastName": "",
      "SubscriberDateOfBirth": null,
      "SubscriberIsSelf": false,
      "MemberId": "",
      "MemberName": "",
      "MemberFirstName": null,
      "MemberLastName": null,
      "MemberDateOfBirth": null,
      "GroupNumber": "",
      "Comments": "",
      "PatientIsSubscriber": null,
      "FrontDocument": null,
      "BackDocument": null,
      "IsCoverageDocumentFromPayer": null,
      "CvgCoveredStatus": 0,
      "CvgReason": 0,
      "FormattedEffectiveDate": "",
      "FormattedEndDate": "",
      "Future": false,
      "Termed": false,
      "PbiId": "",
      "SuspendedText": "",
      "CoverageFHIRId": "",
      "OrganizationId": ""
    }
  ],
  "CoveragesInVerification": [
    {
      "CoverageId": "",
      "CoverageName": "",
      "Index": "",
      "Status": 0,
      "CoverageType": 0,
      "PayorId": "",
      "PayorName": "",
      "PlanName": "",
      "SubscriberId": "",
      "SubscriberName": "",
      "SubscriberFirstName": "",
      "SubscriberLastName": "",
      "SubscriberDateOfBirth": null,
      "SubscriberIsSelf": false,
      "MemberId": "",
      "MemberName": "",
      "MemberFirstName": null,
      "MemberLastName": null,
      "MemberDateOfBirth": null,
      "GroupNumber": "",
      "Comments": "",
      "PatientIsSubscriber": null,
      "FrontDocument": null,
      "BackDocument": null,
      "IsCoverageDocumentFromPayer": null,
      "CvgCoveredStatus": 0,
      "CvgReason": 0,
      "FormattedEffectiveDate": "",
      "FormattedEndDate": "",
      "Future": false,
      "Termed": false,
      "PbiId": "",
      "SuspendedText": "",
      "CoverageFHIRId": "",
      "OrganizationId": ""
    }
  ],
  "IsProxyContext": false,
  "Settings": {
    "IsStandAlone": false,
    "CanUpdate": false,
    "CanViewDetails": false,
    "CanPayPremium": false,
    "CanViewInsHub": false,
    "IsInsHubOn": false
  },
  "HasExistingCoveragesInRTE": false
} as const;

// /insurance/coverages/getpayors — the legacy Insurance activity's payer
// catalogue. Captured on four live instances (three November 2025, one August
// 2025); the field set was identical on all four. `Fields` is a map keyed by
// coverage-form field name (MemberId, GroupNumber, SubscriberId, …) with a
// numeric requirement level, so it is recorded as a "*" map.
export const insuranceGetPayors = {
  "Payors": [
    {
      "Fields": {
        "*": 0
      },
      "SampleCardImages": [],
      "CanUpload": false,
      "IsNonConfiguredPayer": false,
      "SortKey": null,
      "ID": "",
      "Name": "",
      "NameUTF8": null
    }
  ]
} as const;

// /healthadvisories/gettopics
// The Health Maintenance topic list behind the `/HealthAdvisories` activity,
// whose page is a client-rendered shell. Captured on one live instance
// (November 2025, mount /MyChart-PRD): 13 topics, union of their field sets.
// `FormattedDoneDates` is an array of formatted dates, so its element shape is
// a bare string.
export const healthAdvisoriesGetTopics = {
  "HealthAdvisoryViewModelList": [
    {
      "TopicId": "",
      "CareGapType": "",
      "Name": "",
      "DueDateISO": "",
      "LastCompletedDateISO": "",
      "PostponedDateISO": "",
      "LastDoneDateISO": "",
      "StatusCode": "",
      "DueDateOverride": "",
      "Status": "",
      "CanRequestAppointment": false,
      "CanScheduleAppointment": false,
      "IsProviderFirst": false,
      "ContentLinkURL": "",
      "ContentLinkTarget": "",
      "FormattedDueDate": "",
      "FormattedPostponedDate": "",
      "FormattedLastDoneDate": "",
      "FormattedLastCompletedDate": "",
      "FormattedDoneDates": [
        ""
      ],
      "UpdateInformation": {
        "CanMarkAsComplete": false,
        "EarliestCompletionDateISO": "",
        "IsUpdatePending": false,
        "FormattedEnteredDate": null,
        "CanSubmitAttestation": false,
        "HasActiveAttestation": false,
        "HasHSDeclinedAttestation": false,
        "AttestationVersion": 0,
        "PotentialCompletionInfo": {
          "RelevantAttestationTopicID": null,
          "AttestationStatus": 0,
          "ServiceDateISO": "",
          "ServiceDateFormatted": "",
          "ServiceLocation": "",
          "Comments": "",
          "DocumentID": null
        },
        "FormattedPendingAttestedDates": [],
        "CanHideReminderFromHomePage": false,
        "IsHomePageReminderSnoozed": false,
        "HomePageReminderSnoozedUntilDateISO": "",
        "HomePageReminderSnoozedUntilDate": "",
        "HomePageReminderSnoozeDefaultDuration": 0
      },
      "HasUpcomingOrder": false,
      "HasScheduledOrder": false,
      "OrderId": "",
      "OrderTicketId": "",
      "IsActionable": false,
      "ActionDateISO": "",
      "SchedReasonForVisit": "",
      "SchedAppointmentDateISO": "",
      "SchedAppointmentCSN": "",
      "IsSchedulingSuppressed": false,
      "IsAppointmentPotentialCompletion": false,
      "FormattedSchedAppointmentDateISO": "",
      "LastRequestedDateISO": "",
      "FormattedLastRequestedDate": ""
    }
  ],
  "HealthAdvisorySettings": {
    "FormattedGeneralVisitDate": "",
    "GeneralVisitCSN": "",
    "HasApptDetailsSecurity": false,
    "HasUpcomingApptSecurity": false
  }
} as const;

// /api/billing-details/getbenefitssummary — the "Insurance benefits" card on
// the billing activity: the deductible and out-of-pocket-maximum accumulators
// for one guarantor account. Captured on ONE real instance (N=1). `moop` is
// Epic's name for maximum out-of-pocket. Each accumulator carries two buckets;
// on the capture `accountBucket` was entirely blank (empty-string amounts,
// `rollPeriod` the string "0") while `patientBucket` carried the numbers, so
// the empty strings below are the observed neutral, not a placeholder for a
// field that is always populated.
const benefitsBucketShape = {
  "isLimit": false,
  "type": "",
  "totalAmount": "",
  "usedAmount": "",
  "remainingAmount": "",
  "usedRatio": 0,
  "isTotalZero": false,
  "rollPeriodEndDate": "",
  "rollPeriod": "",
  "numberOfPeriods": 0,
  "usedOnPrevLevel": ""
} as const;

const benefitsLimitShape = {
  "type": "",
  "network": "",
  "name": "",
  "accountBucket": benefitsBucketShape,
  "patientBucket": benefitsBucketShape
} as const;

export const getBenefitsSummary = {
  "coverageName": "",
  "payerName": "",
  "payerLogoBlobMagicId": "",
  "lastUpdatedText": "",
  "benefitsPatientId": "",
  "helpText": "",
  "coverageId": "",
  "queryKey": "",
  "noCoverageAvailable": false,
  "hasAmbiguousCoverages": false,
  "hasRTEUpdateInProgress": false,
  "canAccessInsuranceHub": false,
  "canAccessInsuranceSummary": false,
  "canAccessCustomerService": false,
  "canAccessAnyLinks": false,
  "insuranceHubUrl": "",
  "payerPhoneNumber": "",
  "showPhoneNumberAsAction": false,
  "showPhoneNumberAsTextOnly": false,
  "showInsuranceSummaryMessage": false,
  "deductible": benefitsLimitShape,
  "moop": benefitsLimitShape,
  "insuranceLimit": benefitsLimitShape
} as const;

// /api/communicationpreferences/getpreferences
export const getPreferences = {
  "groupers": {
    "*": {
      "hstId": "",
      "title": "",
      "description": "",
      "conceptIds": [
        ""
      ],
      "otherPreferencesLinkPath": "",
      "otherPreferencesLinkText": ""
    }
  },
  "concepts": {
    "*": {
      "hstId": "",
      "title": "",
      "description": "",
      "mediaIds": [
        ""
      ],
      "additionalItemSectionId": ""
    }
  },
  "medias": {
    "*": {
      "mediaId": "",
      "type": "",
      "toggleStatus": 0
    }
  },
  "additionalItemSections": {
    "*": {
      "sectionType": "",
      "optionDescriptionMap": {
        "*": ""
      },
      "optionSelectionMap": {
        "*": false
      },
      "optionIds": [
        ""
      ],
      "sectionDescription": "",
      "sectionId": "",
      "dropDownAdditionalItemId": ""
    }
  },
  "grouperOrder": [
    ""
  ],
  "paperlessBillingRequiredConcepts": [
    ""
  ],
  "canApplyToAll": false,
  "smsFlagOn": false,
  "userAcceptsSms": false,
  "showContactInformation": false,
  "grouperIdToExpandOnLoad": ""
} as const;

// /api/communicationpreferences/getcontactinformation
export const getCommunicationPreferencesContactInformation = {
  "email": "",
  "mobilePhone": "",
  "emailPending": false,
  "mobilePending": false,
  "showLinkToContactInfo": false,
  "mediaTypesMissingContactMethod": [],
  "proxyContextName": "",
  "mobileIsVerified": false
} as const;

// /api/paperless-settings/getcombinedpaperless
export const getCombinedPaperless = {
  "billingInfo": {
    "isLTCEnabled": false,
    "hasAnAuthUser": false,
    "status": 0,
    "allowSignup": false,
    "showNoNotifsPopup": false,
    "allowCancel": false
  },
  "eobInfo": {
    "status": 0,
    "allowSignup": false,
    "showNoNotifsPopup": false,
    "allowCancel": false
  },
  "invoiceInfo": {
    "status": 0,
    "allowSignup": false,
    "showNoNotifsPopup": false,
    "allowCancel": false
  },
  "avsInfo": {
    "status": 0,
    "allowSignup": false,
    "showNoNotifsPopup": false,
    "allowCancel": false
  },
  "showContactInfo": false,
  "expandID": ""
} as const;

// /api/test-results/getresultsreleasepreferences
export const getResultsReleasePreferences = {
  "options": [
    {
      "value": "",
      "titleUtf8": ""
    }
  ],
  "chosenRRPreference": ""
} as const;

// /api/security-settings/getinitialsettings
export const getSecurityInitialSettings = {
  "passwordLastUpdated": "",
  "twoFactorEmailSmsOn": false,
  "twoFactorTOTPOn": false,
  "twoFactorRequired": false,
  "rememberWebDevices": false,
  "rememberWebDevicesAllowed": false,
  "isUserOptedIntoPreviewFeatures": false,
  "arePreviewFeaturesEnabled": false,
  "nativeLoginAllowed": false,
  "passwordChangeAvailable": false,
  "commPrefAvailable": false,
  "passkeyLoginAvailable": false,
  "systemMethodsList": [
    0
  ],
  "allowEmailSmsToggle": false,
  "allowTotpToggle": false,
  "isMyChartCentral": false,
  "isUserDoubleActivated": false,
  "deactivateAccountAllowed": false,
  "hasPersonalInformationSecurity": false
} as const;

// /api/textoptin/getconsentdata
export const getTextOptInConsentData = {
  "consentData": {
    "phone": "",
    "shortCodesConsent": {
      "*": false
    }
  },
  "primarySender": {
    "callToAction": "",
    "termsAndConditionsURL": "",
    "privacyPolicyURL": "",
    "shortCode": "",
    "displayName": "",
    "hasRcsSender": false
  },
  "secondarySenders": []
} as const;

// /api/care-everywhere-opt-out/getceconfiguration
export const getCeConfiguration = {
  "dxtId": 0,
  "isPatientOptedIn": false,
  "doesPatientReqConsent": false,
  "authorizationRequirements": 0,
  "canSignAllOrgAuthorizations": false,
  "hasNonStandardProspectiveAuth": false,
  "hasAuthsOnFile": false,
  "authNotReqReason": 0,
  "authReqReason": 0,
  "canAuthOverride": false,
  "mcesAccessLevel": 0,
  "hideMCESEduVideo": false,
  "isThresholdMet": false,
  "userLocale": "",
  "canChangeCeStatus": false,
  "hasPatientRequiredAuth": false,
  "isPayerOnly": false,
  "orgLogo": "",
  "orgAuthPreferences": false,
  "needsAuthorization": false,
  "authorizationMnemonic": false,
  "allowToggleDXT234": false
} as const;

// --- Signed-in self-scheduling (one instance, December 2026) ---
// Captured from one instance only, on the existing-provider and reschedule
// workflows; the new-provider and ticket workflows were not seen signed in.

// /scheduling/getschedulingworkflowdata — the existing-provider and reschedule workflows, unioned
export const schedulingWorkflowData = {
  "WorkflowSettings": {
    "WorkflowType": 0,
    "FromMinutesOffset": null,
    "FromDaysOffset": 0,
    "ToDaysOffset": 0,
    "NewProvFromDaysOffset": 0,
    "NewProvToDaysOffset": 0,
    "TicketId": null,
    "Csn": "",
    "RootDecisionTreeId": "",
    "DecisionTreeNodeId": "",
    "DecisionTreeAnswerId": null,
    "DecisionTreeNodeCsn": "",
    "AllowedProviderIds": null,
    "PreselectedProviderIds": null,
    "AllowedDepartmentIds": null,
    "PreselectedDepartmentIds": null,
    "PreselectedPatientType": 0,
    "AllowedReasonForVisitIds": null,
    "AllowedVisitTypeIds": null,
    "PreselectedReasonForVisitIds": null,
    "AllowedSpecialtyIds": [],
    "PreselectedSpecialtyId": null,
    "PreselectedSlotUID": null,
    "PromotedSpecialtyIds": [],
    "StartDate": null,
    "EndDate": null,
    "CampaignId": "",
    "LinkSource": null,
    "ReferringPage": null,
    "TermIds": null,
    "InsuranceId": null,
    "ProviderStepSettings": {
      "ReadOnly": false,
      "Hide": false,
      "HideIfOne": false,
      "Collapse": false,
      "CollapseIfOne": false
    },
    "DepartmentStepSettings": {
      "ReadOnly": false,
      "Hide": false,
      "HideIfOne": false,
      "Collapse": false,
      "CollapseIfOne": false
    },
    "ReasonForVisitStepSettings": {
      "ReadOnly": false,
      "Hide": false,
      "HideIfOne": false,
      "Collapse": false,
      "CollapseIfOne": false
    },
    "QuickScheduleStepSettings": null,
    "SpecialtyStepSettings": {
      "ReadOnly": false,
      "Hide": false,
      "HideIfOne": false,
      "Collapse": false,
      "CollapseIfOne": false
    },
    "DateRangeSettings": null,
    "TimePreferences": null,
    "UseOnFileTimePreferences": false,
    "SchedulePreferences": {
      "Days": [],
      "Times": [],
      "TimeStrings": []
    },
    "DaysOfWeekList": [
      ""
    ],
    "PreselectedFilters": [],
    "AvailableFilters": [],
    "AllowTeamScheduling": 0,
    "ShowTeamBeforeSearch": 0,
    "SchedulingVerificationSteps": null,
    "AllowODVVComments": false,
    "RequireODVVComments": false,
    "RequireRequestComments": false,
    "ShowOtherProviderOption": false,
    "ShowOtherRfvOption": false,
    "MaxCommentsLength": 0,
    "RequireECheckInForTelemedicine": false,
    "MultiPhaseECheckInOn": false,
    "AllowOpenSchedulingWizard": false,
    "CanShowProviderFinderDefaultLink": false,
    "CanShowLocationFinderDefaultLink": false,
    "AllowOnMyWay": false,
    "DisableFavoriteAppointments": false,
    "RequestReasons": [],
    "RequireRescheduleReason": false,
    "RescheduleReasons": [],
    "LocationGroupMethod": 0,
    "LocationGroupingBehavior": 0,
    "ProviderNameDisplayFormat": 0,
    "Viewers": [
      {
        "WprId": "",
        "EptId": null,
        "Name": "",
        "Color": null,
        "Photo": "",
        "BlobToken": null,
        "IsSelf": false,
        "Selected": false,
        "AdditionalInfo": null
      }
    ],
    "AllowSelectViewers": false,
    "ShowViewers": false,
    "ShowInsuranceVerificationStep": false,
    "ShowDemographicVerificationStep": false,
    "HasOnDemandVideoVisitSecurity": false,
    "ShowVideoVisitSidebar": false,
    "HasQuickScheduleSecurity": false,
    "ShowEVisitSidebar": false,
    "HasAppointmentDetailsSecurity": false,
    "HasProviderDetailsSecurity": false,
    "IsAlwaysSelfPay": false,
    "ShowSidebarLinks": false,
    "GeolocationNumLocationsToSelect": 0,
    "GeolocationInnerRadius": 0,
    "GeolocationOuterRadius": 0,
    "MaxOpenSchedulingApptCount": 0,
    "CurrentDTE": 0,
    "IsReservationAllowed": false,
    "GeolocationDistanceUnits": 0,
    "GeolocationStreetAddress": [
      ""
    ],
    "Banners": [],
    "AllowSelfSignup": false,
    "IsLoginEnabled": false,
    "TopicIds": [],
    "TopicNames": [],
    "IsWorkflowTurnedOn": false,
    "IsSortingByAvailability": false,
    "ServiceAreas": null,
    "StringKey": null,
    "DisableScheduleAsGuest": false,
    "DefaultProviderLanguages": [],
    "IsStandaloneWidget": false,
    "IsFromPrelogin": false,
    "IsFromShopperState": false,
    "HasSeparateLocationSelectionInTicketBundles": false,
    "IsPatientLocationStepRequired": false,
    "IsProxy": false,
    "ProxyContextName": "",
    "IsAdminLoginFromHyperspace": false,
    "SkipMobileLogout": false,
    "AllowMobileSchedulingInlineRedirects": false,
    "HasPatientLocationRule": false,
    "EmbeddedConsecutiveSlotLoadLimit": 0,
    "CanUseCadenceAppointmentRequests": false,
    "IsInSchedulingDebugMode": false,
    "DebugModeBanner": null,
    "SourceWorkflow": 0,
    "HideBackNavigation": false,
    "IsDemoMode": false,
    "FinderType": null,
    "FromVisits": null,
    "CanAccessMOVisits": false,
    "DxoId": null,
    "UseLegacyQuestionnaires": false
  },
  "Providers": [
    {
      "Name": "",
      "NameLastFirst": "",
      "BioSlug": "",
      "BioId": "",
      "PcpType": null,
      "SpecialtyIds": [
        ""
      ],
      "Specialties": [
        {
          "Value": "",
          "Number": "",
          "Title": "",
          "Abbreviation": "",
          "Abbr": null,
          "Comment": null,
          "IsInactive": false,
          "TitleUtf8": "",
          "AbbreviationUtf8": "",
          "IsFallbackUsed": false
        }
      ],
      "PhotoUrl": "",
      "WebPageUrl": "",
      "AllowedTelemedicineLocations": "",
      "PhotoClass": "",
      "IsStandardProvider": false,
      "IsPCP": false,
      "TeamProviders": [],
      "Languages": [],
      "Gender": "",
      "Credentials": "",
      "ClinicalInterests": [],
      "Affiliations": null,
      "SpecialtySearchTerms": [
        {
          "Id": "",
          "Title": "",
          "Description": null,
          "IconCategoryValue": 0,
          "IconPath": null,
          "TermSlug": null,
          "TermPageKey": 0
        }
      ],
      "ID": "",
      "NameUTF8": null
    }
  ],
  "Departments": [
    {
      "Name": "",
      "Address": [
        ""
      ],
      "Coordinates": {
        "Latitude": 0,
        "Longitude": 0
      },
      "PhoneNumber": "",
      "OverridePhoneNumber": "",
      "IsUsingOverridePhoneNumber": false,
      "TimeZone": {
        "CacheTimeZone": {
          "Value": null,
          "Number": "",
          "Title": "",
          "Abbreviation": null,
          "Abbr": "",
          "Comment": "",
          "IsInactive": false,
          "TitleUtf8": null,
          "AbbreviationUtf8": null,
          "IsFallbackUsed": false
        },
        "DisplayName": ""
      },
      "FromMinutesOffset": null,
      "FromDaysOffset": 0,
      "ToDaysOffset": 0,
      "LookbackDays": 0,
      "AllowTeamScheduling": null,
      "AllowAppointmentRequest": false,
      "DistanceFromHome": 0,
      "SpecialtyGroupId": "",
      "IsEnabledForNewProviderWorkflow": false,
      "HoursOfOperation": [],
      "PhotoUrl": "",
      "CanLoginToSchedule": false,
      "ID": "",
      "NameUTF8": null
    }
  ],
  "Locations": [
    {
      "Name": "",
      "Address": [],
      "Coordinates": {
        "Latitude": null,
        "Longitude": null
      },
      "DistanceFromHome": null,
      "DepartmentIds": [
        ""
      ],
      "ID": "",
      "NameUTF8": null
    }
  ],
  "TelehealthLocations": null,
  "HomeOrganizationName": "",
  "ProviderDepartmentPairs": [
    {
      "ProviderId": "",
      "DepartmentId": "",
      "ChildProviderIds": [],
      "IsTeamMember": false,
      "CanRequest": false,
      "CanScheduleTelemedicine": false,
      "CanLoginToSchedule": false,
      "VisitTypeInformation": [],
      "IsInNetwork": false,
      "PoolLine": null,
      "PoolTier": null
    }
  ],
  "ReasonsForVisit": [
    {
      "Id": "",
      "CategoryValue": "",
      "Title": "",
      "DisplayName": "",
      "CanDirectSchedule": false,
      "CanRequest": false,
      "CanRequestWithoutOverrides": false,
      "DefaultVisitTypeId": "",
      "AllowProviderSelect": false,
      "ReasonForVisitFirst": false,
      "ProviderFirst": false,
      "ProviderDisplayString": null,
      "LocationDisplayString": null,
      "NumberOfAvailableProviders": 0,
      "NumberOfAvailableLocations": 0,
      "ProviderIds": null,
      "DepartmentIds": null,
      "DirectProviderDepartmentPairIDs": [
        ""
      ],
      "RequestProviderDepartmentPairIDs": [],
      "QuickScheduleProviderDepartmentPairIDs": [],
      "RawApptComponents": null,
      "ApptComponentItems": {
        "FromDte": 0,
        "ExpirationDte": 0
      },
      "PhotoUrl": null,
      "PhotoFileName": "",
      "SortOrder": 0,
      "AppointmentRequestIds": [],
      "SpecialtyGroupId": "",
      "EnabledForOnDemandVideoVisits": false,
      "TelemedicineVendorId": null,
      "TelemedicineVisitTypeId": null,
      "ScheduledTelemedicineVendorId": null,
      "OnDemandTelemedicineVendorId": null,
      "TelemedicineHardwareTestFdiId": null,
      "UseDeepLinkForHardwareTest": false,
      "TelemedicineMobileHardwareTestFdiId": null,
      "EnabledForQuickSchedule": false,
      "AllowedTelemedicineLocations": null,
      "AvailablePlatformsForLocalQuickSchedule": null,
      "AvailablePlatformsForLocalOnDemand": null,
      "InternallyAvailableForTelehealth": false,
      "ExternallyAvailableForTelehealth": false,
      "OnDemandRFV": null,
      "OnDemandOrganization": null,
      "OnDemandSlot": null,
      "LineInWDF40040": null,
      "LineInWDF15000": null,
      "InitiallyHidden": false,
      "Description": "",
      "IconCategoryId": 0,
      "CustomImage": "",
      "HasIncompleteSchedulingData": false,
      "ExpectedPatientType": 0,
      "HasPool": false,
      "Pool": null,
      "IconImageUrl": null,
      "IsPlaceholder": false
    }
  ],
  "ReasonForVisitDepartmentOverrides": [],
  "VisitTypes": [
    {
      "Name": null,
      "DisplayName": "",
      "AllowProviderSelect": false,
      "AllowChangeProvAndLocInResched": false,
      "DefaultTelehealthMode": 0,
      "AllowedTelehealthModes": [
        0
      ],
      "TelehealthModeDisplayNames": {
        "*": ""
      },
      "SchedulingInstructions": [],
      "QuestionnaireId": "",
      "DecisionTreeId": "",
      "AnonymousSchedulingDecisionTreeId": "",
      "CustomStepBodyKey": null,
      "CustomStepHeader": null,
      "CustomStepContinueButtonText": null,
      "FromMinutesOffset": null,
      "FromDaysOffset": null,
      "ToDaysOffset": null,
      "AllowTeamScheduling": null,
      "IsAdvanced": false,
      "IsConditionalPanel": null,
      "CanLoadMoreTiers": false,
      "TierSearchRange": null,
      "Tier": 0,
      "PoolLine": null,
      "IsPlaceholder": false,
      "ShowPanelAsMultipleVisits": false,
      "MenuLinkUri": "",
      "MenuLinkCompleteUri": null,
      "DataAttributes": null,
      "HasSeparateLocationSelectionInPanels": false,
      "ShowLocationStepForTelehealthVisit": false,
      "AllowProviderStepInDirectSched": false,
      "ActionPreviews": [],
      "ID": "",
      "NameUTF8": null
    }
  ],
  "ActionPreviews": [],
  "VisitTypeDepartmentOverrides": [
    {
      "VisitTypeId": "",
      "DepartmentId": "",
      "FromMinutesOffset": 0,
      "FromDaysOffset": 0,
      "ToDaysOffset": null,
      "AllowTeamScheduling": 0
    }
  ],
  "Specialties": [],
  "Tickets": [],
  "OrderMap": {},
  "OriginalAppointmentInfo": {
    "BundleId": "",
    "FromDte": null,
    "ToDte": null,
    "Dat": "",
    "SingleReasonForVisitId": "",
    "BundleReasonForVisitId": "",
    "OriginalAppointments": [
      {
        "VisitTypes": [
          {
            "Name": null,
            "DisplayName": "",
            "AllowProviderSelect": false,
            "AllowChangeProvAndLocInResched": false,
            "DefaultTelehealthMode": 0,
            "AllowedTelehealthModes": [
              0
            ],
            "TelehealthModeDisplayNames": {
              "*": ""
            },
            "SchedulingInstructions": [],
            "QuestionnaireId": "",
            "DecisionTreeId": "",
            "AnonymousSchedulingDecisionTreeId": "",
            "CustomStepBodyKey": null,
            "CustomStepHeader": null,
            "CustomStepContinueButtonText": null,
            "FromMinutesOffset": null,
            "FromDaysOffset": null,
            "ToDaysOffset": null,
            "AllowTeamScheduling": null,
            "IsAdvanced": false,
            "IsConditionalPanel": null,
            "CanLoadMoreTiers": false,
            "TierSearchRange": null,
            "Tier": null,
            "PoolLine": null,
            "IsPlaceholder": false,
            "ShowPanelAsMultipleVisits": false,
            "MenuLinkUri": "",
            "MenuLinkCompleteUri": null,
            "DataAttributes": null,
            "HasSeparateLocationSelectionInPanels": false,
            "ShowLocationStepForTelehealthVisit": false,
            "AllowProviderStepInDirectSched": false,
            "ActionPreviews": [],
            "ID": "",
            "NameUTF8": null
          }
        ],
        "Dat": "",
        "Slot": {
          "ProviderId": "",
          "SlotProviderIds": [],
          "DepartmentId": "",
          "VisitTypeId": "",
          "Dte": 0,
          "EncryptedDte": "",
          "DisplayDateTimeUtc": "",
          "DisplayInstantUtc": 0,
          "DisplayDte": 0,
          "DteUtc": 0,
          "ArrivalDteUtc": null,
          "InternalStartTime": 0,
          "StartTime": 0,
          "StartTimeUtc": 0,
          "ArrivalTime": null,
          "ArrivalTimeUtc": null,
          "DateTime": "",
          "TimeZoneMarker": "",
          "PrimaryProvLengthInMin": 0,
          "ClientDatabaseMinuteOffset": 0,
          "IsApptSrchHeld": false,
          "VisitIndex": 0,
          "DateString": "",
          "TimeString": "",
          "ReservationExpirationTimeString": null,
          "ReservationKey": null,
          "ShowTimeZoneMarker": false,
          "DeeplinkURL": null,
          "Uid": null,
          "Hour": 0,
          "Minute": 0,
          "DaysAhead": 0,
          "YearUtc": 0,
          "MonthUtc": 0,
          "DayUtc": 0,
          "HourUtc": 0,
          "MinuteUtc": 0,
          "TimeZoneOffsetInMinutes": 0,
          "TelehealthMode": 0,
          "LengthInMinutes": 0,
          "EffectiveApptTime": 0,
          "IsAllowedDuplicate": false,
          "IsDisallowedDuplicate": false,
          "DuplicateEncounterDte": null,
          "DuplicateVisitTypeName": "",
          "IsPreselected": false,
          "IsRequest": false
        },
        "Providers": [
          {
            "Name": "",
            "NameLastFirst": "",
            "BioSlug": "",
            "BioId": "",
            "PcpType": null,
            "SpecialtyIds": [
              ""
            ],
            "Specialties": [],
            "PhotoUrl": "",
            "WebPageUrl": "",
            "AllowedTelemedicineLocations": "",
            "PhotoClass": "",
            "IsStandardProvider": false,
            "IsPCP": false,
            "TeamProviders": [],
            "Languages": [],
            "Gender": "",
            "Credentials": "",
            "ClinicalInterests": [],
            "Affiliations": null,
            "SpecialtySearchTerms": [
              {
                "Id": "",
                "Title": "",
                "Description": null,
                "IconCategoryValue": 0,
                "IconPath": null,
                "TermSlug": null,
                "TermPageKey": 0
              }
            ],
            "ID": "",
            "NameUTF8": null
          }
        ],
        "Departments": [
          {
            "Name": "",
            "Address": [
              ""
            ],
            "Coordinates": {
              "Latitude": 0,
              "Longitude": 0
            },
            "PhoneNumber": "",
            "OverridePhoneNumber": "",
            "IsUsingOverridePhoneNumber": false,
            "TimeZone": {
              "CacheTimeZone": {
                "Value": null,
                "Number": "",
                "Title": "",
                "Abbreviation": null,
                "Abbr": "",
                "Comment": "",
                "IsInactive": false,
                "TitleUtf8": null,
                "AbbreviationUtf8": null,
                "IsFallbackUsed": false
              },
              "DisplayName": ""
            },
            "FromMinutesOffset": null,
            "FromDaysOffset": null,
            "ToDaysOffset": null,
            "LookbackDays": 0,
            "AllowTeamScheduling": null,
            "AllowAppointmentRequest": false,
            "DistanceFromHome": 0,
            "SpecialtyGroupId": "",
            "IsEnabledForNewProviderWorkflow": false,
            "HoursOfOperation": [],
            "PhotoUrl": null,
            "CanLoginToSchedule": false,
            "ID": "",
            "NameUTF8": null
          }
        ],
        "TicketFromDte": null,
        "TicketToDte": null,
        "TelehealthMode": 0,
        "TicketName": "",
        "RelatedAppointments": [],
        "PatientInstruction": "",
        "HasFutureAppointment": false,
        "BundleId": "",
        "AppointmentRequestIds": []
      }
    ],
    "IsForceSameDay": false
  },
  "OnDemandTelehealthData": {
    "TelehealthLocations": [
      {
        "Number": "",
        "Value": "",
        "Title": "",
        "Abbreviation": "",
        "SelectedByDefault": false,
        "SubLocations": [
          {
            "Number": "",
            "Value": "",
            "Title": "",
            "Abbreviation": "",
            "SelectedByDefault": false,
            "SubLocations": [],
            "ID": null,
            "Name": null,
            "NameUTF8": null
          }
        ],
        "ID": null,
        "Name": null,
        "NameUTF8": null
      }
    ],
    "VideoVisitWaitTime": null,
    "OnDemandVideoVisitCSN": null,
    "XOrgId": null,
    "XOrgCSN": null,
    "ExistingVideoVisitCSN": null,
    "ExistingVideoVisitProviders": null,
    "ShowEmailOption": false,
    "ShowSMSOption": false,
    "CheckEmailOption": false,
    "CheckSMSOption": false,
    "EmailAddress": null,
    "PhoneNumber": null,
    "AreNewODVVsEnabled": false,
    "IsPushNotificationEnabled": false,
    "IsXOrgEnabled": false,
    "InXOrgQueue": false,
    "OnDemandVideoVisitError": false,
    "HideInsuranceStepForXOrg": false,
    "HideSchedulingOptions": false,
    "ExpandSplashPageByDefault": false,
    "HideEstimatedWait": false,
    "HideEstimatedCost": false,
    "ShowEstimatedCostForXORG": false,
    "ShowEstimatedWaitForXORG": false,
    "RequireLocationConfirmation": false,
    "HomeLogoURL": null
  },
  "FavoriteAppointments": [],
  "SchedulingMenusViewModels": [],
  "LoadError": null,
  "IsWidget": false,
  "PreselectedTicketStatus": 0,
  "CanAccessVisitsList": false,
  "OtherRfvUrl": null,
  "OtherRfvFilename": ""
} as const;

// /decisiontrees/decisiontree/nextstep (the signed-in tree; the anonymous one is not conformed)
export const decisionTreeNextStep = {
  "NextInputNode": {
    "CSN": "",
    "ID": "",
    "Type": 0,
    "IsFirst": false,
    "Question": null,
    "Questionnaire": null,
    "Insurance": null,
    "DecisionTree": null,
    "DeclutterNavigationButtons": false
  },
  "TraversalInfo": {
    "TreeID": "",
    "TreeAnswerID": "",
    "SourceWorkflow": 0,
    "RestartTree": false,
    "TreeWasDirty": false,
    "TreeWasLocked": false,
    "IsTraversalComplete": false,
    "AdditionalContext": {
      "VisitTypeID": "",
      "TicketID": null,
      "AppointmentRequestIds": null,
      "OriginalApptDAT": null,
      "FavoriteApptDAT": null,
      "OrdersString": null,
      "IsFromPrelogin": false,
      "SchedulingWorkflowType": 0,
      "TermIds": null,
      "SchedGrouperIds": null,
      "IsAuthenticatedWidget": false
    },
    "ParentAnswerID": null,
    "UseReactQuestionnairesAndQuestions": false
  }
} as const;

// /scheduling/evaluatequestionnaireanswers
export const evaluateQuestionnaireAnswers = {
  "StopScheduling": false,
  "Instructions": "",
  "ReloadDynamicData": 0,
  "VisitTypeId": null,
  "StopLqfChain": false,
  "HqaId": "",
  "LqfId": "",
  "ProvidersToSelect": [],
  "ReplacedAllOriginalProviders": false
} as const;

// /scheduling/getslots
export const schedulingGetSlots = {
  "Solutions": [
    {
      "Slots": [
        {
          "ProviderId": "",
          "SlotProviderIds": [],
          "DepartmentId": "",
          "VisitTypeId": "",
          "Dte": 0,
          "EncryptedDte": "",
          "DisplayDateTimeUtc": "",
          "DisplayInstantUtc": 0,
          "DisplayDte": 0,
          "DteUtc": 0,
          "ArrivalDteUtc": 0,
          "InternalStartTime": 0,
          "StartTime": 0,
          "StartTimeUtc": 0,
          "ArrivalTime": 0,
          "ArrivalTimeUtc": 0,
          "DateTime": "",
          "TimeZoneMarker": "",
          "PrimaryProvLengthInMin": 0,
          "ClientDatabaseMinuteOffset": 0,
          "IsApptSrchHeld": false,
          "VisitIndex": 0,
          "DateString": "",
          "TimeString": "",
          "ReservationExpirationTimeString": null,
          "ReservationKey": null,
          "ShowTimeZoneMarker": false,
          "DeeplinkURL": null,
          "Uid": null,
          "Hour": 0,
          "Minute": 0,
          "DaysAhead": 0,
          "YearUtc": 0,
          "MonthUtc": 0,
          "DayUtc": 0,
          "HourUtc": 0,
          "MinuteUtc": 0,
          "TimeZoneOffsetInMinutes": 0,
          "TelehealthMode": 0,
          "LengthInMinutes": 0,
          "EffectiveApptTime": 0,
          "IsAllowedDuplicate": false,
          "IsDisallowedDuplicate": false,
          "DuplicateEncounterDte": null,
          "DuplicateVisitTypeName": "",
          "IsPreselected": false,
          "IsRequest": false
        }
      ],
      "HasPassedFilterCheck": false
    }
  ],
  "ErrorCode": null,
  "ContinueInfo": {
    "State": 0,
    "SearchRangeStartDte": 0,
    "SearchRangeEndDte": 0,
    "NextProviderIndex": "",
    "IsStopSearch": false
  }
} as const;

// /scheduling/reserveappointment
export const reserveAppointment = {
  "IsSuccess": false,
  "Error": {
    "ErrorCode": "",
    "ErrorMessage": [],
    "PatientFriendlyErrorMessage": [
      ""
    ],
    "PatientFriendlyErrorMessageTitle": "",
    "PatientFriendlyErrorMessageButtonText": "",
    "IsPatientFriendlyErrorMessageRecoverable": false,
    "IsPatientFriendlyErrorMessageIconHidden": false,
    "BackUrl": null,
    "IsPrelogin": false
  },
  "Reservations": [
    {
      "ReservationKey": "",
      "ReservationExpirationTimeString": ""
    }
  ]
} as const;

// /scheduling/reviewappointment — and /scheduling/scheduleappointment, which answers the same shape
export const scheduleAppointmentResult = {
  "Success": false,
  "Warnings": [],
  "Error": {
    "ErrorCode": "",
    "ErrorMessage": [],
    "PatientFriendlyErrorMessage": [
      ""
    ],
    "PatientFriendlyErrorMessageTitle": "",
    "PatientFriendlyErrorMessageButtonText": "",
    "IsPatientFriendlyErrorMessageRecoverable": false,
    "IsPatientFriendlyErrorMessageIconHidden": false,
    "BackUrl": null,
    "IsPrelogin": false
  },
  "PatientInstructionsHtml": null,
  "Appointments": [
    {
      "CSN": "",
      "UCI": "",
      "WasScheduledOnRemoteDeployment": false,
      "IsECheckInAvailable": false,
      "VisitPayment": {
        "Amount": "",
        "Type": 0,
        "RawAmount": 0
      },
      "PatientInstructionsHTML": "",
      "DepartmentInstructions": [
        ""
      ],
      "ArrivalLocation": "",
      "CanShowAppointmentTime": false,
      "TelehealthMode": 0,
      "DisplayName": "",
      "AppointmentLength": 0,
      "ArrivalTime": 0,
      "ArrivalTimeString": "",
      "CanSaveAsFavorite": false,
      "CanAddToWaitListWithFastPass": false,
      "AddToWaitListByDefault": false,
      "IsExpectedArrival": false
    }
  ],
  "CommentsSettings": {
    "AreCommentsAllowed": false,
    "AreCommentsRequired": false,
    "MaxCommentsLength": 0
  },
  "HasMobileLoginToken": false,
  "VTMWarnings": [],
  "ChiefComplaints": [],
  "IsChiefComplaintAllowed": false
} as const;

// /visits/cancel — the JSON the page passes its CancelAppointmentDirectController inline
export const cancelAppointmentPage = {
  "Dat": null,
  "Appointment": null,
  "AppointmentsToBeCanceled": [
    {
      "HasPaymentFeature": false,
      "HasQuestionnaireFeature": false,
      "HasNewPvdFeature": false,
      "PatientEstimateId": "",
      "CanShowEstimates": false,
      "EstimatesUrl": "",
      "HasSurgicalProcedures": false,
      "EncryptedCsn": "",
      "EncryptedDat": "",
      "IsEVisit": false,
      "WaitTimeHours": null,
      "WaitTimeMinutes": null,
      "IsOnWaitList": false,
      "CanAddToWaitList": false,
      "CanRemoveFromWaitList": false,
      "CanShowWaitList": false,
      "HasDenyJoiningVideoVisits": false,
      "Questionnaires": [],
      "ServiceName": null,
      "QuestionnaireAvailableDateString": null,
      "HasAdditionalActions": false,
      "CanShowArrivalAdditionalActions": false,
      "HasPatientVisitGuide": false,
      "ShowPatientVisitGuide": false,
      "LimitVisitGuideToEncounter": false,
      "CanShowDepartmentDirections": false,
      "IsFromScheduling": false,
      "IsFromRescheduling": false,
      "IsAlreadyScheduledTicket": false,
      "IsTicketUnavailable": false,
      "IsSignInFailed": false,
      "IsSignInInProgress": false,
      "CanShowConfirmation": false,
      "ShouldShowGuideBanner": false,
      "PatientInstructionsHTML": "",
      "HasNoVisibleQuestionnaires": false,
      "CanShowQuestionnaireContent": false,
      "VisibleQuestionnaires": [],
      "IncompleteQuestionnaireCount": 0,
      "ClinicSteps": [],
      "HasClinicSteps": false,
      "HasDepartmentContent": false,
      "AdditionalActions": {},
      "ECheckInBarcode": "",
      "IsInHelloPatientWindow": false,
      "IsECheckInConfirmationView": false,
      "ECheckInHasQuestionnaireLink": false,
      "ECheckInHasQuestionnaireStep": false,
      "CancelLinkType": null,
      "HasUnavailableQuestionnaires": false,
      "IsSelfSignupAllowed": false,
      "SelfSignupToken": null,
      "SelfSignupCustomUrl": null,
      "ClientId": null,
      "TelemedicineGuideBannerViewModel": {
        "HeaderText": null,
        "DetailText": null,
        "AssistiveText": null,
        "ButtonLabel": null,
        "ButtonAssistiveText": null,
        "ButtonUrl": null,
        "ButtonID": null,
        "ButtonClass": null,
        "ButtonData": null,
        "TelephoneLink": null,
        "ButtonLabelSecondary": null,
        "ButtonUrlSecondary": null,
        "ButtonIDSecondary": null,
        "ButtonClassSecondary": null,
        "ButtonAriaDescribedByContentSecondary": null,
        "ButtonAriaDescribedByIdSecondary": null,
        "ButtonDataSecondary": null,
        "DisableDetailTextHtmlEncoding": false,
        "BannerType": null,
        "BannerTypeReact": null,
        "IconOverride": null,
        "IconAltTextOverride": null,
        "FontSize": 0,
        "UseH3Header": false
      },
      "IsInfinite": false,
      "NumberOfAvailableAppointments": 0,
      "AppointmentName": null,
      "ScheduleAppointmentUri": null,
      "CanShowConfirmButton": false,
      "CanShowPaymentsButton": false,
      "CanShowHardwareTestButton": false,
      "ShouldShowTeleMode": false,
      "TextMessageResult": 0,
      "HasArrivalError": false,
      "Csn": "",
      "Id": "",
      "ReferenceID": "",
      "OrganizationLinks": [],
      "PrimaryOrganizationLink": null,
      "Organization": {
        "OrganizationId": "",
        "OrganizationIdentifier": "",
        "RelatedOrganizations": null,
        "HasChildOrgs": false,
        "CELocationId": null,
        "CELocationHSI": null,
        "WebsiteName": null,
        "OrganizationName": "",
        "MyChartAppName": null,
        "SsnLabel": null,
        "IsLocal": false,
        "LogoUrl": "",
        "TermsAndConditionsUrl": null,
        "ProxyTermsAndConditionsUrl": null,
        "Address": [
          ""
        ],
        "DisplayAddress": null,
        "DiscreteAddress": {
          "StreetAddress": [
            ""
          ],
          "City": "",
          "State": "",
          "StateName": "",
          "Zip": "",
          "Country": ""
        },
        "ContactInformation": null,
        "UrlList": [
          {
            "Type": 0,
            "Value": ""
          }
        ],
        "IsSSO": false,
        "IncompleteH2GSetup": false,
        "LastEncounterInfo": null,
        "IsGeneric": false,
        "PayerOrgDetails": {
          "OrganizationId": null,
          "IsPayerOnly": false,
          "IsPayvider": false,
          "IsPayer": false,
          "IsPayerLicensedForMyChart": false,
          "PayerChildWebsiteName": null,
          "PayerDXO": null,
          "PayerChildH2GAuthUrl": null,
          "PayerCvgLogo": null,
          "PayerCvgLogoMagicId": null,
          "PayerCvgToken": null,
          "PayerCvgName": null
        },
        "IsMyChartCentral": false,
        "IsSameOrganization": false
      },
      "EncodedOrgID": null,
      "Month": 0,
      "DateOfMonth": "",
      "Year": "",
      "IsLocal": false,
      "IsNonEpic": false,
      "IsSingleProvider": false,
      "Telemedicine": null,
      "EVisit": null,
      "CanShowTelemedicine": false,
      "Dat": "",
      "Date": "",
      "Time": "",
      "IsClientTime": false,
      "ClientTimeZoneMarker": "",
      "EncounterType": 0,
      "VisitTypeName": "",
      "Instant": "",
      "ArrivalTime": "",
      "CanShowArrivalTime": false,
      "EarlyArrivalReason": "",
      "DurationInMinutes": 0,
      "HasDuration": false,
      "Copay": null,
      "CanShowPayments": false,
      "ShortDate": "",
      "IsTimeToBeDetermined": false,
      "IsHideVisitTime": false,
      "CanShowAppointmentTime": false,
      "TimeZone": "",
      "Providers": [
        {
          "EncryptedId": "",
          "Name": "",
          "Type": 0,
          "PhotoUrl": "",
          "PhotoLink": "",
          "WebPageUrl": "",
          "HasPhotoOnBlob": false,
          "PhotoBlobToken": "",
          "IsPerson": false,
          "Department": {
            "Id": "",
            "Name": "",
            "Address": [
              ""
            ],
            "HasAddress": false,
            "PhoneNumber": "",
            "Instructions": [
              ""
            ],
            "ShouldShowInstructions": false,
            "TimeZone": "",
            "ArrivalLocation": "",
            "Specialty": {
              "Value": "",
              "Title": "",
              "TitleUtf8": null,
              "Abbreviation": ""
            },
            "CanShowDrivingDirections": false,
            "IsPreadmissionLocation": false
          },
          "PhotoClass": ""
        }
      ],
      "OtherProviders": [],
      "NumberOfOthers": 0,
      "PrimaryProvider": {
        "EncryptedId": "",
        "Name": "",
        "Type": 0,
        "PhotoUrl": "",
        "PhotoLink": "",
        "WebPageUrl": "",
        "HasPhotoOnBlob": false,
        "PhotoBlobToken": "",
        "IsPerson": false,
        "Department": {
          "Id": "",
          "Name": "",
          "Address": [
            ""
          ],
          "HasAddress": false,
          "PhoneNumber": "",
          "Instructions": [
            ""
          ],
          "ShouldShowInstructions": false,
          "TimeZone": "",
          "ArrivalLocation": "",
          "Specialty": {
            "Value": "",
            "Title": "",
            "TitleUtf8": null,
            "Abbreviation": ""
          },
          "CanShowDrivingDirections": false,
          "IsPreadmissionLocation": false
        },
        "PhotoClass": ""
      },
      "PrimaryProviderName": "",
      "PrimaryDepartment": {
        "Id": "",
        "Name": "",
        "Address": [
          ""
        ],
        "HasAddress": false,
        "PhoneNumber": "",
        "Instructions": [
          ""
        ],
        "ShouldShowInstructions": false,
        "TimeZone": "",
        "ArrivalLocation": "",
        "Specialty": {
          "Value": "",
          "Title": "",
          "TitleUtf8": null,
          "Abbreviation": ""
        },
        "CanShowDrivingDirections": false,
        "IsPreadmissionLocation": false
      },
      "CanRequestCancel": false,
      "IsCanceled": false,
      "CanReschedule": false,
      "RescheduledDat": "",
      "IsDetailsEnabled": false,
      "IsInHomeVisit": false,
      "ECheckIn": {
        "Status": {
          "Value": "",
          "Title": "",
          "Abbreviation": ""
        },
        "IsNotStarted": false,
        "IsInProgress": false,
        "IsComplete": false,
        "Barcode": "",
        "HasBarcodeStep": false,
        "ClinicSteps": [],
        "RequiredECheckInSteps": [],
        "OptionalECheckInSteps": [],
        "UnavailableECheckInSteps": [],
        "HasQuestionnaireLink": false,
        "IsAdmission": false,
        "IsSurgery": false,
        "IsQnrAfterBarcode": false,
        "IsConfirmationView": false,
        "SignUpLink": null,
        "HasSignUpLink": false,
        "IsRequiredForTelemedicine": false,
        "CanShow": false,
        "HasPaymentECheckInStep": false,
        "HasQuestionnaireStep": false,
        "IsInHelloPatientWindow": false,
        "MultiPhaseOn": false
      },
      "CanShowECheckIn": false,
      "ShouldDeprecateECheckInBrand": false,
      "IsMultiPhaseOn": false,
      "CanShowECheckInComplete": false,
      "IsECheckInComplete": false,
      "HasChildrenNeedingECheckIn": false,
      "NextIncompleteVisitECheckInCsn": null,
      "IsEcheckInEnabled": false,
      "IsECheckInIncomplete": false,
      "CanECheckIn": false,
      "ShouldShowECheckInInGuideBanner": false,
      "CanShowAddToCalendar": false,
      "IsPastVisit": false,
      "HighlightDate": "",
      "IsDrivingDirectionsEnabled": false,
      "ConfirmationStatus": 0,
      "IsConfirmed": false,
      "IsCancelRequestSent": false,
      "CanDirectlyCancel": false,
      "IsUsingFallbackVisitTypeName": false,
      "ChiefComplaint": "",
      "Diagnoses": null,
      "HasSentUpgradeRequest": false,
      "CanSendUpgradeRequest": false,
      "IsUserInitiatedArrivalAllowed": false,
      "SelfArrivalMechanism": 0,
      "SelfArrivalBannerViewModel": null,
      "GeolocationArrival": 0,
      "ArrivalStatus": 0,
      "PatientNextStepInstructions": "",
      "ArrivalAdditionalActions": [],
      "IsArrived": false,
      "IsProxyRequestMinorFormOn": false,
      "ProxyRequestMinorForm": "",
      "GuestPatientFirstName": null,
      "TelehealthMode": 0,
      "IsUnverifiedOnDemandVideoVisit": false,
      "EncryptedLvvId": null,
      "InProgress": false,
      "IsResidentialMed": false,
      "ShowPFIOLink": false,
      "IsCEOptedIn": false,
      "UserMyChartStatus": 0,
      "EncounterIsSurgery": false,
      "EncounterIsEDVisit": false,
      "IsPreadmission": false,
      "SurgeryTimeOfDay": 0,
      "PreadmissionLocation": null,
      "Cases": null,
      "IsHovPreadmission": false,
      "HasProcedures": false,
      "NumberOfProcedures": 0,
      "SurgicalProcedures": null,
      "ComponentVisits": null,
      "HasComponentVisits": false,
      "HasPaymentInfo": false,
      "IsFullyPaid": false,
      "HasRequiredMinimumPrepay": false,
      "RequiredPaymentDueDate": null,
      "CompleteECheckInCount": 0,
      "TotalECheckInCount": 0,
      "EpisodeDetails": {
        "GestationalAge": ""
      }
    }
  ],
  "LinkedAppointments": null,
  "CancelReasons": [],
  "CancelReasonRequired": false,
  "AllowComments": false,
  "IsAlreadyCanceled": false,
  "Copay": null,
  "EdDat": "",
  "Error": null,
  "AllowCancelSequentialAppointments": false,
  "IsDirectLink": false,
  "DepartmentPhone": ""
} as const;

// /visits/cancel/cancelappointmentdirect
export const cancelAppointmentDirect = {
  "Success": false,
  "DepartmentPhone": null,
  "Error": null
} as const;
