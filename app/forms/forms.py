from flask_wtf import FlaskForm
from wtforms import SelectField, SubmitField ,StringField, FloatField, TextAreaField
from wtforms.validators import DataRequired

class SkinTestForm(FlaskForm):
    q1 = SelectField('How does your skin usually feel in the morning?', choices=[
        ('Dryness', 'Tight and dry'),
        ('Oily skin', 'Oily and shiny'),
        ('Sensitive', 'Normal or sensitive')
    ], validators=[DataRequired()])

    q2 = SelectField('How often do you experience breakouts?', choices=[
        ('Oily skin', 'Frequently'),
        ('Sensitive', 'Sometimes'),
        ('Dryness', 'Rarely')
    ], validators=[DataRequired()])

    q3 = SelectField('How does your skin react to new products?', choices=[
        ('Sensitive', 'Irritated/redness'),
        ('Oily skin', 'Breakouts'),
        ('Dryness', 'Feels dry or flaky')
    ], validators=[DataRequired()])

    q4 = SelectField('Do you notice dry patches?', choices=[
        ('Dryness', 'Yes, very often'),
        ('Sensitive', 'Sometimes'),
        ('Oily skin', 'Not at all')
    ], validators=[DataRequired()])

    q5 = SelectField('What does your skin look like by the end of the day?', choices=[
        ('Oily skin', 'Oily'),
        ('Dryness', 'Dull and flaky'),
        ('Sensitive', 'Normal')
    ], validators=[DataRequired()])

    submit = SubmitField('Submit Skin Test')


class HairTestForm(FlaskForm):
    q1 = SelectField('How does your scalp usually feel?', choices=[
        ('Dry scalp', 'Tight and flaky'),
        ('Oily scalp', 'Greasy'),
        ('Normal scalp', 'Normal')
    ], validators=[DataRequired()])

    q2 = SelectField('How often does your hair get oily?', choices=[
        ('Oily scalp', 'Very quickly (within a day)'),
        ('Normal scalp', 'After 2-3 days'),
        ('Dry scalp', 'Hardly ever')
    ], validators=[DataRequired()])

    q3 = SelectField('Do you have issues with dandruff?', choices=[
        ('Dry scalp', 'Yes, frequently'),
        ('Normal scalp', 'Occasionally'),
        ('Oily scalp', 'No')
    ], validators=[DataRequired()])

    q4 = SelectField('How does your scalp feel after using shampoo?', choices=[
        ('Dry scalp', 'Dry and tight'),
        ('Normal scalp', 'Clean and normal'),
        ('Oily scalp', 'Still oily')
    ], validators=[DataRequired()])

    q5 = SelectField('What is the texture of your scalp/hair?', choices=[
        ('Oily scalp', 'Greasy and sticky'),
        ('Dry scalp', 'Rough or flaky'),
        ('Normal scalp', 'Balanced')
    ], validators=[DataRequired()])

    submit = SubmitField('Submit Hair Test')

class AddProductForm(FlaskForm):
    name = StringField('Product Name', validators=[DataRequired()])
    description = TextAreaField('Description')
    price = FloatField('Price', validators=[DataRequired()])
    image_url = StringField('Image URL')  # Static path or external link
    category = SelectField('Category', choices=[
        ('skin', 'Skin Care'),
        ('hair', 'Hair Care'),
        ('makeup', 'Makeup')
    ], validators=[DataRequired()])
    submit = SubmitField('Add Product')
