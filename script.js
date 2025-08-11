// DOM Elements
const form = document.getElementById('cardForm');
const completedState = document.getElementById('completedState');
const continueBtn = document.getElementById('continueBtn');

// Form inputs
const cardholderNameInput = document.getElementById('cardholderName');
const cardNumberInput = document.getElementById('cardNumberInput');
const expiryMonthInput = document.getElementById('expiryMonth');
const expiryYearInput = document.getElementById('expiryYear');
const cvcInput = document.getElementById('cvcInput');

// Card display elements
const cardNameDisplay = document.getElementById('cardName');
const cardNumberDisplay = document.getElementById('cardNumber');
const cardExpiryDisplay = document.getElementById('cardExpiry');
const cardCvcDisplay = document.getElementById('cardCvc');

// Error message elements
const nameError = document.getElementById('nameError');
const numberError = document.getElementById('numberError');
const expiryError = document.getElementById('expiryError');
const cvcError = document.getElementById('cvcError');

// Validation patterns
const patterns = {
  cardNumber: /^[0-9\s]*$/,
  expiryMonth: /^(0[1-9]|1[0-2])$/,
  expiryYear: /^[0-9]{2}$/,
  cvc: /^[0-9]{3,4}$/,
  name: /^[a-zA-Z\s]*$/
};

// Format card number with spaces
function formatCardNumber(value) {
  // Remove all non-digit characters
  const digits = value.replace(/\D/g, '');
  // Add spaces every 4 digits
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

// Format expiry date
function formatExpiry(month, year) {
  const formattedMonth = month.padStart(2, '0');
  const formattedYear = year.padStart(2, '0');
  return `${formattedMonth}/${formattedYear}`;
}

// Update card display in real-time
function updateCardDisplay() {
  // Update cardholder name
  const nameValue = cardholderNameInput.value.trim();
  cardNameDisplay.textContent = nameValue || 'Jane Appleseed';

  // Update card number
  const numberValue = cardNumberInput.value;
  const formattedNumber = formatCardNumber(numberValue);
  cardNumberDisplay.textContent = formattedNumber || '0000 0000 0000 0000';

  // Update expiry date
  const monthValue = expiryMonthInput.value;
  const yearValue = expiryYearInput.value;
  if (monthValue || yearValue) {
    cardExpiryDisplay.textContent = formatExpiry(monthValue, yearValue);
  } else {
    cardExpiryDisplay.textContent = '00/00';
  }

  // Update CVC
  const cvcValue = cvcInput.value;
  cardCvcDisplay.textContent = cvcValue || '000';
}

// Clear error messages
function clearErrors() {
  const errorElements = [nameError, numberError, expiryError, cvcError];
  const inputElements = [cardholderNameInput, cardNumberInput, expiryMonthInput, expiryYearInput, cvcInput];
  
  errorElements.forEach(error => error.textContent = '');
  inputElements.forEach(input => input.classList.remove('error'));
}

// Show error message
function showError(errorElement, inputElement, message) {
  errorElement.textContent = message;
  inputElement.classList.add('error');
}

// Validate individual fields
function validateField(field, value) {
  switch (field) {
    case 'name':
      if (!value.trim()) {
        return 'Can\'t be blank';
      }
      if (!patterns.name.test(value)) {
        return 'Wrong format, letters only';
      }
      return null;

    case 'cardNumber':
      const digits = value.replace(/\s/g, '');
      if (!digits) {
        return 'Can\'t be blank';
      }
      if (!/^\d+$/.test(digits)) {
        return 'Wrong format, numbers only';
      }
      if (digits.length !== 16) {
        return 'Must be 16 digits';
      }
      return null;

    case 'expiryMonth':
      if (!value) {
        return 'Can\'t be blank';
      }
      if (!patterns.expiryMonth.test(value)) {
        return 'Invalid month';
      }
      return null;

    case 'expiryYear':
      if (!value) {
        return 'Can\'t be blank';
      }
      if (!patterns.expiryYear.test(value)) {
        return 'Invalid year';
      }
      // Check if the date is not in the past
      const currentYear = new Date().getFullYear() % 100;
      const currentMonth = new Date().getMonth() + 1;
      const inputYear = parseInt(value);
      const inputMonth = parseInt(expiryMonthInput.value);
      
      if (inputYear < currentYear || (inputYear === currentYear && inputMonth < currentMonth)) {
        return 'Card expired';
      }
      return null;

    case 'cvc':
      if (!value) {
        return 'Can\'t be blank';
      }
      if (!patterns.cvc.test(value)) {
        return 'Invalid CVC';
      }
      return null;

    default:
      return null;
  }
}

// Validate entire form
function validateForm() {
  clearErrors();
  let isValid = true;

  // Validate name
  const nameValidation = validateField('name', cardholderNameInput.value);
  if (nameValidation) {
    showError(nameError, cardholderNameInput, nameValidation);
    isValid = false;
  }

  // Validate card number
  const numberValidation = validateField('cardNumber', cardNumberInput.value);
  if (numberValidation) {
    showError(numberError, cardNumberInput, numberValidation);
    isValid = false;
  }

  // Validate expiry month
  const monthValidation = validateField('expiryMonth', expiryMonthInput.value);
  if (monthValidation) {
    showError(expiryError, expiryMonthInput, monthValidation);
    isValid = false;
  }

  // Validate expiry year (only if month is valid)
  if (!monthValidation) {
    const yearValidation = validateField('expiryYear', expiryYearInput.value);
    if (yearValidation) {
      showError(expiryError, expiryYearInput, yearValidation);
      isValid = false;
    }
  }

  // Validate CVC
  const cvcValidation = validateField('cvc', cvcInput.value);
  if (cvcValidation) {
    showError(cvcError, cvcInput, cvcValidation);
    isValid = false;
  }

  return isValid;
}

// Reset form to initial state
function resetForm() {
  form.reset();
  clearErrors();
  updateCardDisplay();
  form.style.display = 'flex';
  completedState.style.display = 'none';
}

// Show completed state
function showCompletedState() {
  form.style.display = 'none';
  completedState.style.display = 'flex';
}

// Event Listeners

// Real-time card updates
cardholderNameInput.addEventListener('input', updateCardDisplay);
cardNumberInput.addEventListener('input', (e) => {
  // Format card number as user types
  const formatted = formatCardNumber(e.target.value);
  if (formatted.length <= 19) { // 16 digits + 3 spaces
    e.target.value = formatted;
  }
  updateCardDisplay();
});

expiryMonthInput.addEventListener('input', (e) => {
  // Only allow numbers
  e.target.value = e.target.value.replace(/\D/g, '');
  updateCardDisplay();
});

expiryYearInput.addEventListener('input', (e) => {
  // Only allow numbers
  e.target.value = e.target.value.replace(/\D/g, '');
  updateCardDisplay();
});

cvcInput.addEventListener('input', (e) => {
  // Only allow numbers
  e.target.value = e.target.value.replace(/\D/g, '');
  updateCardDisplay();
});

// Clear errors on input focus
[cardholderNameInput, cardNumberInput, expiryMonthInput, expiryYearInput, cvcInput].forEach(input => {
  input.addEventListener('focus', () => {
    input.classList.remove('error');
    // Clear specific error message
    const errorMap = {
      'cardholderName': nameError,
      'cardNumberInput': numberError,
      'expiryMonth': expiryError,
      'expiryYear': expiryError,
      'cvcInput': cvcError
    };
    const errorElement = errorMap[input.id];
    if (errorElement) {
      errorElement.textContent = '';
    }
  });
});

// Form submission
form.addEventListener('submit', (e) => {
  e.preventDefault();
  
  if (validateForm()) {
    showCompletedState();
  }
});

// Continue button (reset form)
continueBtn.addEventListener('click', resetForm);

// Keyboard navigation improvements
document.addEventListener('keydown', (e) => {
  // Allow form submission with Enter key when on submit button
  if (e.key === 'Enter' && document.activeElement.type === 'submit') {
    e.preventDefault();
    form.dispatchEvent(new Event('submit'));
  }
  
  // Allow continue with Enter key when on continue button
  if (e.key === 'Enter' && document.activeElement === continueBtn) {
    e.preventDefault();
    resetForm();
  }
});

// Initialize card display
updateCardDisplay();

// Accessibility improvements
// Announce form errors to screen readers
function announceErrors() {
  const errors = document.querySelectorAll('.error-message');
  const errorMessages = Array.from(errors)
    .filter(error => error.textContent.trim())
    .map(error => error.textContent)
    .join('. ');
  
  if (errorMessages) {
    // Create a temporary element for screen reader announcement
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = `Form errors: ${errorMessages}`;
    document.body.appendChild(announcement);
    
    // Remove after announcement
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }
}

// Add screen reader only class to CSS
const style = document.createElement('style');
style.textContent = `
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
`;
document.head.appendChild(style);

// Enhanced form validation with better error announcements
form.addEventListener('submit', (e) => {
  e.preventDefault();
  
  if (validateForm()) {
    showCompletedState();
  } else {
    // Announce errors for accessibility
    setTimeout(announceErrors, 100);
  }
});