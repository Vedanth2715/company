from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from datetime import datetime
import os

class ExcelExporter:
    def __init__(self, filename=None):
        self.filename = filename or f"report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"
        self.wb = Workbook()
        self.wb.remove(self.wb.active)  # Remove default sheet
    
    def create_header_style(self):
        return {
            'font': Font(bold=True, color='FFFFFF', size=12),
            'fill': PatternFill(start_color='366092', end_color='366092', fill_type='solid'),
            'alignment': Alignment(horizontal='center', vertical='center', wrap_text=True),
            'border': Border(
                left=Side(style='thin'),
                right=Side(style='thin'),
                top=Side(style='thin'),
                bottom=Side(style='thin')
            )
        }
    
    def create_data_style(self):
        return {
            'alignment': Alignment(horizontal='left', vertical='center'),
            'border': Border(
                left=Side(style='thin'),
                right=Side(style='thin'),
                top=Side(style='thin'),
                bottom=Side(style='thin')
            )
        }
    
    def apply_style(self, cell, style):
        cell.font = style.get('font', cell.font)
        cell.fill = style.get('fill', cell.fill)
        cell.alignment = style.get('alignment', cell.alignment)
        cell.border = style.get('border', cell.border)
    
    def add_employee_sheet(self, employee_data):
        """Add employee details sheet"""
        ws = self.wb.create_sheet('Employee Profile')
        
        header_style = self.create_header_style()
        data_style = self.create_data_style()
        
        # Add title
        ws['A1'] = 'Employee Profile Report'
        ws['A1'].font = Font(bold=True, size=14)
        ws.merge_cells('A1:H1')
        
        # Headers
        headers = ['Field', 'Value']
        for col, header in enumerate(headers, 1):
            cell = ws.cell(row=3, column=col, value=header)
            self.apply_style(cell, header_style)
        
        row = 4
        for key, value in employee_data.items():
            ws.cell(row=row, column=1, value=key)
            ws.cell(row=row, column=2, value=str(value))
            self.apply_style(ws.cell(row=row, column=1), data_style)
            self.apply_style(ws.cell(row=row, column=2), data_style)
            row += 1
        
        ws.column_dimensions['A'].width = 25
        ws.column_dimensions['B'].width = 35
        
        return ws
    
    def add_projects_sheet(self, projects_data):
        """Add projects sheet"""
        ws = self.wb.create_sheet('Projects')
        
        header_style = self.create_header_style()
        data_style = self.create_data_style()
        
        # Add title
        ws['A1'] = 'Projects Report'
        ws['A1'].font = Font(bold=True, size=14)
        ws.merge_cells('A1:F1')
        
        # Headers
        headers = ['Project Name', 'Status', 'Start Date', 'End Date', 'Completion %', 'Description']
        for col, header in enumerate(headers, 1):
            cell = ws.cell(row=3, column=col, value=header)
            self.apply_style(cell, header_style)
        
        row = 4
        for project in projects_data:
            ws.cell(row=row, column=1, value=project.get('project_name', ''))
            ws.cell(row=row, column=2, value=project.get('status', ''))
            ws.cell(row=row, column=3, value=project.get('start_date', ''))
            ws.cell(row=row, column=4, value=project.get('end_date', ''))
            ws.cell(row=row, column=5, value=project.get('completion_percentage', 0))
            ws.cell(row=row, column=6, value=project.get('description', ''))
            
            for col in range(1, 7):
                self.apply_style(ws.cell(row=row, column=col), data_style)
            row += 1
        
        ws.column_dimensions['A'].width = 25
        ws.column_dimensions['B'].width = 15
        ws.column_dimensions['C'].width = 15
        ws.column_dimensions['D'].width = 15
        ws.column_dimensions['E'].width = 15
        ws.column_dimensions['F'].width = 30
        
        return ws
    
    def add_feedback_sheet(self, feedback_data):
        """Add feedback sheet"""
        ws = self.wb.create_sheet('Feedback')
        
        header_style = self.create_header_style()
        data_style = self.create_data_style()
        
        # Add title
        ws['A1'] = 'Feedback Report'
        ws['A1'].font = Font(bold=True, size=14)
        ws.merge_cells('A1:E1')
        
        # Headers
        headers = ['Type', 'Rating', 'Feedback', 'Created Date', 'Project']
        for col, header in enumerate(headers, 1):
            cell = ws.cell(row=3, column=col, value=header)
            self.apply_style(cell, header_style)
        
        row = 4
        for feedback in feedback_data:
            ws.cell(row=row, column=1, value=feedback.get('feedback_type', ''))
            ws.cell(row=row, column=2, value=feedback.get('rating', ''))
            ws.cell(row=row, column=3, value=feedback.get('feedback_text', ''))
            ws.cell(row=row, column=4, value=feedback.get('created_at', ''))
            ws.cell(row=row, column=5, value=feedback.get('project_id', ''))
            
            for col in range(1, 6):
                self.apply_style(ws.cell(row=row, column=col), data_style)
            row += 1
        
        ws.column_dimensions['A'].width = 15
        ws.column_dimensions['B'].width = 10
        ws.column_dimensions['C'].width = 40
        ws.column_dimensions['D'].width = 15
        ws.column_dimensions['E'].width = 10
        
        return ws
    
    def add_company_dashboard_sheet(self, stats_data, employees_data):
        """Add company-wide dashboard sheet"""
        ws = self.wb.create_sheet('Company Dashboard')
        
        header_style = self.create_header_style()
        data_style = self.create_data_style()
        
        # Title
        ws['A1'] = 'Company Dashboard Report'
        ws['A1'].font = Font(bold=True, size=16, color='366092')
        ws.merge_cells('A1:D1')
        
        # Summary Statistics
        ws['A3'] = 'Key Metrics'
        ws['A3'].font = Font(bold=True, size=12)
        
        metrics_row = 4
        for key, value in stats_data.items():
            ws.cell(row=metrics_row, column=1, value=key)
            ws.cell(row=metrics_row, column=2, value=value)
            self.apply_style(ws.cell(row=metrics_row, column=1), header_style)
            self.apply_style(ws.cell(row=metrics_row, column=2), data_style)
            metrics_row += 1
        
        # Employee Summary
        ws['A10'] = 'Employee Summary'
        ws['A10'].font = Font(bold=True, size=12)
        
        emp_headers = ['Employee ID', 'Name', 'Department', 'Position', 'Status']
        for col, header in enumerate(emp_headers, 1):
            cell = ws.cell(row=11, column=col, value=header)
            self.apply_style(cell, header_style)
        
        row = 12
        for emp in employees_data:
            ws.cell(row=row, column=1, value=emp.get('employee_id', ''))
            ws.cell(row=row, column=2, value=f"{emp.get('first_name', '')} {emp.get('last_name', '')}")
            ws.cell(row=row, column=3, value=emp.get('department', ''))
            ws.cell(row=row, column=4, value=emp.get('position', ''))
            ws.cell(row=row, column=5, value='Approved' if emp.get('approved') else 'Pending')
            
            for col in range(1, 6):
                self.apply_style(ws.cell(row=row, column=col), data_style)
            row += 1
        
        ws.column_dimensions['A'].width = 15
        ws.column_dimensions['B'].width = 25
        ws.column_dimensions['C'].width = 20
        ws.column_dimensions['D'].width = 20
        ws.column_dimensions['E'].width = 15
        
        return ws
    
    def save(self, filepath=None):
        """Save the workbook"""
        filepath = filepath or self.filename
        self.wb.save(filepath)
        return filepath
