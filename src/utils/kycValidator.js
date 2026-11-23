/**
 * Real Estate KYC & Identity Validation Utilities (Web Client)
 * Offline instant algorithms + Razorpay/Government verification backend connector
 */

const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
];

const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]
];

const GST_STATE_CODES = {
  '01': 'Jammu and Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh',
  '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh',
  '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh', '13': 'Nagaland', '14': 'Manipur',
  '15': 'Mizoram', '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam', '19': 'West Bengal',
  '20': 'Jharkhand', '21': 'Odisha', '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat',
  '25': 'Daman and Diu', '26': 'Dadra and Nagar Haveli', '27': 'Maharashtra', '28': 'Andhra Pradesh (Old)',
  '29': 'Karnataka', '30': 'Goa', '31': 'Lakshadweep', '32': 'Kerala', '33': 'Tamil Nadu',
  '34': 'Puducherry', '35': 'Andaman and Nicobar Islands', '36': 'Telangana', '37': 'Andhra Pradesh', '38': 'Ladakh'
};

const PAN_ENTITY_TYPES = {
  'P': 'Individual / Person',
  'C': 'Company (Pvt Ltd / Public Ltd)',
  'F': 'Partnership Firm / LLP',
  'H': 'Hindu Undivided Family (HUF)',
  'A': 'Association of Persons (AOP)',
  'T': 'Trust',
  'B': 'Body of Individuals (BOI)',
  'L': 'Local Authority',
  'J': 'Artificial Juridical Person',
  'G': 'Government Agency'
};

/**
 * 1. Offline PAN Structure & Entity Validator
 */
export function validatePanOffline(pan, expectedLastName = '') {
  if (!pan) return { valid: false, message: 'PAN is required' };
  const cleanPan = pan.trim().toUpperCase();
  const pattern = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

  if (!pattern.test(cleanPan)) {
    return {
      valid: false,
      pan: cleanPan,
      message: 'Invalid PAN format. Must be 10 characters (e.g. ABCDE1234F).'
    };
  }

  const entityCode = cleanPan[3];
  const entityType = PAN_ENTITY_TYPES[entityCode] || 'Unknown Entity';
  const surnameInitial = cleanPan[4];
  let initialMatch = null;

  if (expectedLastName && expectedLastName.trim()) {
    initialMatch = (expectedLastName.trim().toUpperCase()[0] === surnameInitial);
  }

  return {
    valid: true,
    pan: cleanPan,
    entityCode,
    entityType,
    isIndividual: (entityCode === 'P'),
    isBusiness: ['C', 'F', 'T', 'A', 'B'].includes(entityCode),
    surnameInitial,
    initialMatch,
    message: `Valid PAN format (${entityType})`
  };
}

/**
 * 2. Offline GSTIN Validator (Luhn Mod-36 Checksum)
 */
export function validateGstOffline(gstin) {
  if (!gstin) return { valid: false, message: 'GSTIN is required' };
  const clean = gstin.trim().toUpperCase();
  const pattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

  if (!pattern.test(clean)) {
    return {
      valid: false,
      gstin: clean,
      message: 'Invalid GSTIN format. Must be 15 characters matching state & PAN format.'
    };
  }

  const stateCode = clean.substring(0, 2);
  const stateName = GST_STATE_CODES[stateCode] || 'Unknown State';
  const embeddedPan = clean.substring(2, 12);
  const panInfo = validatePanOffline(embeddedPan);

  // Calculate Mod-36 Checksum
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let factor = 1;
  let sum = 0;
  const checkChar = clean[14];

  for (let i = 0; i < 14; i++) {
    const codePoint = chars.indexOf(clean[i]);
    let digit = factor * codePoint;
    factor = (factor === 2) ? 1 : 2;
    digit = Math.floor(digit / 36) + (digit % 36);
    sum += digit;
  }

  const remainder = sum % 36;
  const checkCodePoint = (36 - remainder) % 36;
  const calculatedCheckChar = chars[checkCodePoint];
  const checksumValid = (calculatedCheckChar === checkChar);

  if (!checksumValid) {
    return {
      valid: false,
      gstin: clean,
      stateCode,
      stateName,
      message: `GSTIN failed checksum verification. Expected ${calculatedCheckChar}, got ${checkChar}.`
    };
  }

  return {
    valid: true,
    gstin: clean,
    stateCode,
    stateName,
    embeddedPan,
    businessType: panInfo.entityType,
    message: `Valid GSTIN registered in ${stateName} (${panInfo.entityType})`
  };
}

/**
 * 3. Offline Aadhaar Validator (Verhoeff Algorithm)
 */
export function validateAadhaarOffline(aadhaar) {
  if (!aadhaar) return { valid: false, message: 'Aadhaar is required' };
  const clean = aadhaar.replace(/[^0-9]/g, '');

  if (clean.length !== 12) {
    return { valid: false, message: 'Aadhaar must be exactly 12 numeric digits.' };
  }

  if (clean[0] === '0' || clean[0] === '1') {
    return { valid: false, message: 'Aadhaar cannot begin with 0 or 1.' };
  }

  let c = 0;
  const reversed = clean.split('').reverse().map(Number);
  for (let i = 0; i < reversed.length; i++) {
    c = VERHOEFF_D[c][VERHOEFF_P[i % 8][reversed[i]]];
  }

  const isValid = (c === 0);
  return {
    valid: isValid,
    masked: `XXXX-XXXX-${clean.slice(-4)}`,
    last4: clean.slice(-4),
    message: isValid ? 'Valid Aadhaar (Verhoeff checksum passed)' : 'Invalid Aadhaar (failed Verhoeff checksum)'
  };
}

/**
 * 4. Offline Bank IFSC Validator
 */
export function validateIfscOffline(ifsc) {
  if (!ifsc) return { valid: false, message: 'IFSC code is required' };
  const clean = ifsc.trim().toUpperCase();
  const pattern = /^[A-Z]{4}0[A-Z0-9]{6}$/;

  if (!pattern.test(clean)) {
    return {
      valid: false,
      ifsc: clean,
      message: 'Invalid IFSC format (e.g. HDFC0000001). 11 characters required.'
    };
  }

  return {
    valid: true,
    ifsc: clean,
    bankCode: clean.substring(0, 4),
    message: 'Valid IFSC format'
  };
}

/**
 * 5. Offline Builder Corporate CIN & LLPIN Decoder
 */
export function validateCinOffline(cin) {
  if (!cin) return { valid: false, message: 'CIN is required' };
  const clean = cin.replace(/[\s]/g, '').toUpperCase();

  const cinRegex = /^([LU])([0-9]{5})([A-Z]{2})([0-9]{4})([A-Z]{3})([0-9]{6})$/;
  const match = clean.match(cinRegex);

  if (match) {
    const isListed = match[1] === 'L';
    const nicCode = match[2];
    const stateCode = match[3];
    const year = parseInt(match[4], 10);
    const classCode = match[5];
    const rocNumber = match[6];

    const classNames = {
      'PTC': 'Private Limited Company',
      'PLC': 'Public Limited Company',
      'OPC': 'One Person Company',
      'GOI': 'Government Company',
      'NPL': 'Section 8 Non-Profit',
      'FTC': 'Foreign Subsidiary'
    };

    return {
      valid: true,
      cin: clean,
      isCin: true,
      isListed,
      listingStatus: isListed ? 'Listed Public Ltd' : 'Unlisted Company',
      nicCode,
      stateCode,
      year,
      companyClass: classNames[classCode] || classCode,
      rocNumber,
      isRealEstateRelated: ['70', '45', '68', '41', '42', '43'].includes(nicCode.substring(0, 2)),
      message: `Valid CIN: ${classNames[classCode] || classCode} (${year})`
    };
  }

  // Check LLPIN
  const llpMatch = clean.match(/^([A-Z]{3})-?([0-9]{4,5})$/);
  if (llpMatch) {
    return {
      valid: true,
      cin: clean,
      isLlp: true,
      llpin: `${llpMatch[1]}-${llpMatch[2]}`,
      companyClass: 'Limited Liability Partnership (LLP)',
      message: 'Valid LLPIN format for LLP entity'
    };
  }

  return {
    valid: false,
    cin: clean,
    message: 'Invalid CIN format. Must be 21 characters (e.g. U70102MH2018PTC312345) or LLPIN.'
  };
}

/**
 * 6. Offline Driving License Format Validator
 */
export function validateDrivingLicenseOffline(dl) {
  if (!dl) return { valid: false, message: 'Driving License is required' };
  const clean = dl.replace(/[\s\-]/g, '').toUpperCase();
  const match = clean.match(/^([A-Z]{2})([0-9]{2})([0-9]{4})([0-9]{7})$/);

  if (!match) {
    return {
      valid: false,
      dl: clean,
      message: 'Invalid Driving License format (e.g. DL0420110012345).'
    };
  }

  const stateCode = match[1];
  const rtoCode = match[2];
  const issueYear = parseInt(match[3], 10);
  const currentYear = new Date().getFullYear();

  if (issueYear < 1960 || issueYear > currentYear) {
    return {
      valid: false,
      dl: clean,
      message: `Invalid DL issue year (${issueYear})`
    };
  }

  return {
    valid: true,
    dl: clean,
    masked: `${stateCode}${rtoCode}XXXX${clean.slice(-4)}`,
    stateCode,
    rtoCode,
    issueYear,
    message: `Valid Driving License (RTO ${rtoCode}, Issue Year: ${issueYear})`
  };
}

/**
 * 7. Offline Director Identification Number (DIN) Validator
 */
export function validateDinOffline(din, directorName = '') {
  if (!din) return { valid: false, message: 'DIN is required' };
  const clean = din.trim();

  if (!/^[0-8][0-9]{7}$/.test(clean)) {
    return {
      valid: false,
      din: clean,
      message: 'Invalid DIN format. Must be an 8-digit numeric ID starting from 0 to 8.'
    };
  }

  // Reject sequences like 00000000
  if (/^([0-9])\1{7}$/.test(clean)) {
    return {
      valid: false,
      din: clean,
      message: 'Invalid DIN: Cannot be a sequence of repeated identical digits.'
    };
  }

  return {
    valid: true,
    din: clean,
    directorName: directorName ? directorName.trim() : null,
    mcaUrl: 'https://www.mca.gov.in/mcafoportal/showDirectorMasterData.do',
    message: 'Valid 8-digit Director Identification Number (DIN)'
  };
}

/**
 * 8. Offline MSME Udyam Registration Validator
 */
export function validateUdyamOffline(udyam) {
  if (!udyam) return { valid: false, message: 'Udyam number is required' };
  const clean = udyam.trim().toUpperCase();
  const match = clean.match(/^UDYAM-([A-Z]{2})-([0-9]{2})-([0-9]{7})$/);

  if (!match) {
    return {
      valid: false,
      udyam: clean,
      message: 'Invalid Udyam format (e.g. UDYAM-MH-01-0012345).'
    };
  }

  const stateCode = match[1];
  const districtCode = match[2];
  const seqNumber = match[3];

  return {
    valid: true,
    udyam: clean,
    stateCode,
    districtCode,
    seqNumber,
    officialPortalUrl: 'https://udyamregistration.gov.in/Udyam_Verify.aspx',
    message: `Valid MSME Udyam Registration (${stateCode} District ${districtCode})`
  };
}

/**
 * 9. Online Verification Connector (Calls Backend /api/v1/kyc/*)
 */
export async function verifyKycOnline(type, payload = {}) {
  const endpointMap = {
    pan: '/api/v1/kyc/verify-pan',
    gst: '/api/v1/kyc/verify-gst',
    aadhaar: '/api/v1/kyc/verify-aadhaar',
    bank: '/api/v1/kyc/verify-bank',
    upi: '/api/v1/kyc/verify-upi',
    ifsc: '/api/v1/kyc/verify-ifsc',
    pincode: '/api/v1/kyc/verify-pincode',
    cin: '/api/v1/kyc/verify-cin',
    dl: '/api/v1/kyc/verify-dl',
    din: '/api/v1/kyc/verify-din',
    udyam: '/api/v1/kyc/verify-udyam',
    companySearch: '/api/v1/kyc/company/search',
    companyVerify: '/api/v1/kyc/company/verify'
  };

  const endpoint = endpointMap[type];
  if (!endpoint) {
    throw new Error(`Unsupported KYC type: ${type}`);
  }

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';
  const response = await fetch(`${baseUrl}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  return await response.json();
}

/**
 * 10. Fetch Dynamic KYC Configuration Rules from Backend
 * Allows Web UI to dynamically enforce role-specific required vs optional checks
 */
export async function fetchKycRules(role = '') {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';
    const query = role ? `?role=${encodeURIComponent(role)}` : '';
    const response = await fetch(`${baseUrl}/api/v1/kyc/rules${query}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });

    if (!response.ok) return null;
    const json = await response.json();
    return json.data || null;
  } catch (error) {
    console.warn('Failed to load KYC dynamic rules:', error);
    return null;
  }
}
