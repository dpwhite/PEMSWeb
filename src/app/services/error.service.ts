import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ErrorService {

  constructor() { }

  getFormFieldErrorMessage(fieldName: string): string {
    switch (fieldName) {
      case 'projectName':
        return 'Project Name is required and must be at least 3 characters long.';
      case 'projectDescription':
        return 'Project Description is required.';
      case 'salesOrderNumber':
        return 'Sales Order Number must be at least 10 characters long.';
      case 'quoteNumber':
        return 'Quote Number is required.';
      case 'projectStartDate':
        return 'Project Start Date is required.';
      case 'projectCompletionDate':
        return 'Project Completion Date is required and must be greater than Project Start Date.';
      case 'clientName':
        return 'Client Name is required.';
      case 'vendorPONumber':
        return 'Vendor PO Number is required and must be at least 10 characters long.';
      case 'clientPONumber':
        return 'Client PO Number is required and must be at least 10 characters long.';
      default:
        return '';
    }
  }
}
